'use server';
import { prisma } from './lib/prisma';
import { Board, TaskStatus, TaskType } from '@prisma/client';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

// Helpers
async function log(taskId: string, actorId: string, type: string, payload: any = {}) {
  await prisma.eventLog.create({ data: { taskId, actorId, type, payload } });
}

// Create / Quick capture
const CreateTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  notes: z.string().optional(),
  board: z.nativeEnum(Board).default(Board.BRAIN_DUMP),
  companyId: z.string().nullable().optional(),
  projectId: z.string().nullable().optional(),
  dueISO: z.string().optional(),
  type: z.nativeEnum(TaskType).default(TaskType.TASK)
});

export async function createTask(input: any, userId: string) {
  const data = CreateTaskSchema.parse(input);
  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      notes: data.notes,
      board: data.board,
      status: TaskStatus.OPEN,
      companyId: data.companyId ?? null,
      projectId: data.projectId ?? null,
      type: data.type,
      dueDate: data.dueISO ? new Date(data.dueISO) : null,
      firstDueDate: data.dueISO ? new Date(data.dueISO) : null,
      createdById: userId,
    }
  });
  await log(task.id, userId, 'CREATED', task);
  revalidatePath('/board');
  return task;
}

// Move to Agenda (single)
export async function moveToAgenda(taskId: string, userId: string, dueISO?: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing || existing.createdById !== userId) throw new Error('Unauthorized');
  
  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      board: Board.AGENDA,
      status: TaskStatus.OPEN,
      ...(dueISO ? { dueDate: new Date(dueISO), firstDueDate: { set: new Date(dueISO) } } : {})
    }
  });
  await log(taskId, userId, 'MOVED_TO_AGENDA', { dueISO });
  revalidatePath('/board');
  return task;
}

// Chunk into several agenda tasks (original -> HISTORY/CHUNKED)
export async function chunkTask(parentId: string, userId: string, children: Array<{
  title: string; description?: string; notes?: string; dueISO?: string; companyId?: string | null; projectId?: string | null; type?: TaskType;
}>) {
  const existing = await prisma.task.findUnique({ where: { id: parentId } });
  if (!existing || existing.createdById !== userId) throw new Error('Unauthorized');
  
  const created = await prisma.$transaction(async (tx) => {
    const kids = await Promise.all(children.map(c => tx.task.create({
      data: {
        title: c.title,
        description: c.description,
        notes: c.notes,
        board: Board.AGENDA,
        status: TaskStatus.OPEN,
        companyId: c.companyId ?? null,
        projectId: c.projectId ?? null,
        dueDate: c.dueISO ? new Date(c.dueISO) : null,
        firstDueDate: c.dueISO ? new Date(c.dueISO) : null,
        type: c.type ?? TaskType.TASK,
        createdById: userId,
        createdFromId: parentId,
      }
    })));
    await tx.task.update({ where: { id: parentId }, data: { board: Board.HISTORY, status: TaskStatus.CHUNKED } });
    return kids;
  });
  await log(parentId, userId, 'CHUNKED', { count: created.length });
  revalidatePath('/board');
  return created;
}

export async function abandonTask(taskId: string, userId: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing || existing.createdById !== userId) throw new Error('Unauthorized');
  
  await prisma.task.update({ where: { id: taskId }, data: { board: Board.HISTORY, status: TaskStatus.ABANDONED } });
  await log(taskId, userId, 'ABANDONED');
  revalidatePath('/board');
}

// Agenda status machine
export async function setAgendaStatus(taskId: string, userId: string, next: 'DONE'|'CANCELLED'|'POSTPONED'|'IN_PROGRESS'|'WAITING', newDueISO?: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing || existing.createdById !== userId) throw new Error('Unauthorized');
  
  const moveToHistory = next === 'DONE' || next === 'CANCELLED';
  await prisma.task.update({
    where: { id: taskId },
    data: {
      status: next as any,
      board: moveToHistory ? Board.HISTORY : Board.AGENDA,
      ...(newDueISO ? { dueDate: new Date(newDueISO) } : {})
    }
  });
  await log(taskId, userId, 'UPDATE_STATUS', { next, newDueISO });
  revalidatePath('/board');
}

// Search (FTS)
export async function searchBoard(board: Board, q: string) {
  // If you added the FTS index, use raw SQL for speed
  return prisma.$queryRawUnsafe(
    `SELECT * FROM "Task"
     WHERE board = $1 AND to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(description,'') || ' ' || coalesce(notes,'') || ' ' || coalesce(place,'')) @@ plainto_tsquery('simple', $2)
     ORDER BY "updatedAt" DESC LIMIT 100`,
    board, q
  );
}

export async function filterTasks(board: Board, companyId?: string | null, projectId?: string | null) {
  return prisma.task.findMany({
    where: { board, ...(companyId ? { companyId } : {}), ...(projectId ? { projectId } : {}) },
    orderBy: [{ dueDate: 'asc' }, { updatedAt: 'desc' }]
  });
}

// Companies & Projects (inline create)
export async function createCompany(name: string, colorHex: string, ownerId: string) {
  const c = await prisma.company.create({ data: { name, colorHex, owners: { connect: { id: ownerId } } } });
  revalidatePath('/board');
  return c;
}
export async function createProject(name: string, ownerCompanyId: string | null, colorHex: string, userId: string) {
  // Verify user owns the company if provided
  if (ownerCompanyId) {
    const company = await prisma.company.findUnique({ where: { id: ownerCompanyId }, include: { owners: true } });
    if (!company || !company.owners.some(o => o.id === userId)) throw new Error('Unauthorized');
  }
  const p = await prisma.project.create({ data: { name, companyId: ownerCompanyId, colorHex } });
  revalidatePath('/board');
  return p;
}