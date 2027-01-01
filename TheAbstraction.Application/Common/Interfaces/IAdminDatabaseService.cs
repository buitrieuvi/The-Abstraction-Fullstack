using System.Text.Json;

namespace TheAbstraction.Application.Common.Interfaces;

public record AdminTableSummaryDto(string Name, long Count, string[] EditableColumns);
public record AdminTableRowsDto(string Name, string[] EditableColumns, IReadOnlyList<Dictionary<string, object?>> Rows);

public interface IAdminDatabaseService
{
    Task<IReadOnlyList<AdminTableSummaryDto>> GetTablesAsync(CancellationToken ct);
    Task<AdminTableRowsDto?> GetRowsAsync(string table, int take, CancellationToken ct);
    Task<string?> CreateRowAsync(string table, Dictionary<string, JsonElement> values, CancellationToken ct);
    Task<bool?> UpdateRowAsync(string table, string id, Dictionary<string, JsonElement> values, CancellationToken ct);
    Task<bool?> DeleteRowAsync(string table, string id, CancellationToken ct);
}
