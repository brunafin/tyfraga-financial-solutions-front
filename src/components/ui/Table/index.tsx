type Column<T> = {
  header: string;
  accessor: keyof T;
  render?: (value: any, row: T) => React.ReactNode;
};

type TableProps<T> = {
  columns: Column<T>[];
  data: T[];
  counterInfo?: string;
  variant?: "default" | "plain";
  size?: "sm" | "md";
};

function Table<T>({
  columns,
  data,
  counterInfo,
  variant = "default",
  size = "sm",
}: TableProps<T>) {
  const rowClassName =
    variant === "plain"
      ? "border-t border-primary/10 bg-white"
      : "border-t border-primary/20 bg-light hover:bg-gray-50 transition-colors";
  const bodyTextClassName =
    size === "md" ? "text-sm sm:text-base" : "text-xs sm:text-sm";
  return (
    <div className="w-full overflow-x-auto">
      {counterInfo && <p className="text-text/70 mb-2">{counterInfo}</p>}
      <table className="w-full rounded-md overflow-hidden">
        <thead className="bg-primary/10">
          <tr className="border-0">
            {columns.map((col, index) => (
              <th
                key={index}
                className={`text-left p-3 text-xs font-semibold text-text/80 sm:text-sm ${index === columns.length - 1 ? "text-right" : ""}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="text-center p-4 text-text"
              >
                Nenhum registro encontrado
              </td>
            </tr>
          )}

          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={rowClassName}
            >
              {columns.map((col, colIndex) => {
                const value = row[col.accessor];

                return (
                  <td key={colIndex} className={`p-3 ${bodyTextClassName} ${colIndex === columns.length - 1 ? "text-right" : ""}`}>
                    {col.render
                      ? col.render(value, row)
                      : String(value)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;