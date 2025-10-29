'use client';

export default function DailyRoutineBar() {
  return (
    <div className="sticky top-0 z-20 bg-white border-b px-3 py-2 shadow-sm mb-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-base">Daily Routine</h2>
        <div className="flex gap-2">
          <button className="text-xs text-gray-600 hover:text-gray-900">
            Info
          </button>
        </div>
      </div>
      <div className="flex gap-2 mt-2">
        <button className="px-3 py-1 text-xs border rounded hover:bg-gray-50">
          Workout 45m
        </button>
        <button className="px-3 py-1 text-xs border rounded hover:bg-gray-50">
          Read 20m
        </button>
        <button className="px-3 py-1 text-xs border rounded hover:bg-gray-50">
          Journal
        </button>
      </div>
    </div>
  );
}

