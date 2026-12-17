export function FormSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="space-y-2">
        <div className="h-6 w-2/5 rounded bg-gray-200" />
        <div className="h-4 w-3/4 rounded bg-gray-200" />
      </div>

      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="space-y-2">
          <div className="h-4 w-1/4 rounded bg-gray-200" />
          <div className="h-11 w-full rounded-md bg-gray-200" />
        </div>
      ))}

      <div className="space-y-2">
        <div className="h-4 w-1/3 rounded bg-gray-200" />
        <div className="h-24 w-full rounded-md bg-gray-200" />
      </div>

      <div className="h-11 w-full rounded-md bg-gray-200" />
    </div>
  );
}
