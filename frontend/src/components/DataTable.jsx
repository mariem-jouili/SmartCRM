
function DataTable({
                       columns,
                       data = [],
                       emptyMessage = "No data available",
                   }) {
    return (
        <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">

            <table className="w-full text-sm text-left">

                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                    {columns.map((column) => (
                        <th
                            key={column.key}
                            scope="col"
                            className="px-6 py-4 font-semibold"
                        >
                            {column.label}
                        </th>
                    ))}
                </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">

                {data.length === 0 ? (
                    <tr>
                        <td
                            colSpan={columns.length}
                            className="px-6 py-10 text-center text-gray-500"
                        >
                            {emptyMessage}
                        </td>
                    </tr>
                ) : (
                    data.map((row) => (
                        <tr
                            key={row._id}
                            className="hover:bg-gray-50 transition-colors"
                        >
                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    className="px-6 py-4 text-gray-700"
                                >
                                    {column.render
                                        ? column.render(row)
                                        : row[column.key] ?? "-"}
                                </td>
                            ))}
                        </tr>
                    ))
                )}

                </tbody>

            </table>

        </div>
    );
}

export default DataTable;
