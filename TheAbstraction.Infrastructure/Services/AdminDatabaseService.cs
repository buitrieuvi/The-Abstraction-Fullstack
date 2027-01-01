using System.Data.Common;
using System.Text.Json;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using TheAbstraction.Application.Common.Exceptions;
using TheAbstraction.Application.Common.Interfaces;
using TheAbstraction.Infrastructure.Data;

namespace TheAbstraction.Infrastructure.Services;

public sealed class AdminDatabaseService(ApplicationDbContext db) : IAdminDatabaseService
{
    private static readonly IReadOnlyDictionary<string, string[]> EditableColumns = new Dictionary<string, string[]>(StringComparer.OrdinalIgnoreCase)
    {
        ["Categories"] = ["Name"],
        ["Products"] = ["Name", "Description", "CategoryId", "OwnerId"],
        ["ProductVariants"] = ["ProductId", "Sku", "Price", "Stock", "SortOrder", "DynamicAttributes"],
        ["SocialPosts"] = ["AuthorId", "Title", "Content"],
        ["SocialComments"] = ["PostId", "AuthorId", "Content"],
        ["SocialFriendships"] = ["RequesterId", "AddresseeId", "Status"],
        ["SocialMessages"] = ["SenderId", "RecipientId", "Content"]
    };

    public async Task<IReadOnlyList<AdminTableSummaryDto>> GetTablesAsync(CancellationToken ct)
    {
        var connection = db.Database.GetDbConnection();
        await db.Database.OpenConnectionAsync(ct);
        var result = new List<AdminTableSummaryDto>();
        foreach (var table in EditableColumns)
        {
            await using var command = connection.CreateCommand();
            command.CommandText = $"SELECT COUNT(*) FROM \"{table.Key}\"";
            var count = Convert.ToInt64(await command.ExecuteScalarAsync(ct));
            result.Add(new AdminTableSummaryDto(table.Key, count, table.Value));
        }
        return result;
    }

    public async Task<AdminTableRowsDto?> GetRowsAsync(string table, int take, CancellationToken ct)
    {
        if (!TryGetTable(table, out var tableName, out var columns)) return null;
        if (take is < 1 or > 500) throw new BadRequestException("take must be between 1 and 500");

        var connection = db.Database.GetDbConnection();
        await db.Database.OpenConnectionAsync(ct);
        await using var command = connection.CreateCommand();
        command.CommandText = $"SELECT * FROM \"{tableName}\" ORDER BY \"CreatedDate\" DESC LIMIT @take";
        AddParameter(command, "@take", take);
        await using var reader = await command.ExecuteReaderAsync(ct);
        var rows = new List<Dictionary<string, object?>>();
        while (await reader.ReadAsync(ct))
        {
            var row = new Dictionary<string, object?>();
            for (var index = 0; index < reader.FieldCount; index++)
                row[reader.GetName(index)] = await reader.IsDBNullAsync(index, ct) ? null : reader.GetValue(index);
            rows.Add(row);
        }
        return new AdminTableRowsDto(tableName, columns, rows);
    }

    public async Task<string?> CreateRowAsync(string table, Dictionary<string, JsonElement> values, CancellationToken ct)
    {
        if (!TryGetTable(table, out var tableName, out var columns)) return null;
        ValidateValues(values, columns);

        var id = Guid.NewGuid().ToString();
        var names = new[] { "Id", "CreatedDate", "ModifiedDate" }.Concat(values.Keys).ToArray();
        var parameters = names.Select((_, index) => $"@p{index}").ToArray();
        var now = DateTime.UtcNow.ToString("O");
        var connection = db.Database.GetDbConnection();
        await db.Database.OpenConnectionAsync(ct);
        await using var command = connection.CreateCommand();
        command.CommandText = $"INSERT INTO \"{tableName}\" ({string.Join(",", names.Select(name => $"\"{name}\""))}) VALUES ({string.Join(",", parameters)})";
        AddParameter(command, parameters[0], id);
        AddParameter(command, parameters[1], now);
        AddParameter(command, parameters[2], now);
        var index = 3;
        foreach (var value in values.Values) AddParameter(command, parameters[index++], ToValue(value));

        try
        {
            await command.ExecuteNonQueryAsync(ct);
        }
        catch (Exception exception) when (exception is SqliteException or DbUpdateException)
        {
            throw new ConflictException("Dữ liệu không hợp lệ hoặc bị trùng khóa.", exception);
        }

        return id;
    }

    public async Task<bool?> UpdateRowAsync(string table, string id, Dictionary<string, JsonElement> values, CancellationToken ct)
    {
        if (!TryGetTable(table, out var tableName, out var columns)) return null;
        ValidateValues(values, columns);

        var assignments = values.Keys.Select((column, index) => $"\"{column}\" = @p{index}").ToList();
        assignments.Add("\"ModifiedDate\" = @modified");
        var connection = db.Database.GetDbConnection();
        await db.Database.OpenConnectionAsync(ct);
        await using var command = connection.CreateCommand();
        command.CommandText = $"UPDATE \"{tableName}\" SET {string.Join(",", assignments)} WHERE \"Id\" = @id";
        var index = 0;
        foreach (var value in values.Values) AddParameter(command, $"@p{index++}", ToValue(value));
        AddParameter(command, "@modified", DateTime.UtcNow.ToString("O"));
        AddParameter(command, "@id", id);

        try
        {
            return await command.ExecuteNonQueryAsync(ct) > 0;
        }
        catch (SqliteException exception)
        {
            throw new ConflictException("Dữ liệu không hợp lệ hoặc bị trùng khóa.", exception);
        }
    }

    public async Task<bool?> DeleteRowAsync(string table, string id, CancellationToken ct)
    {
        if (!TryGetTable(table, out var tableName, out _)) return null;

        var connection = db.Database.GetDbConnection();
        await db.Database.OpenConnectionAsync(ct);
        await using var command = connection.CreateCommand();
        command.CommandText = $"DELETE FROM \"{tableName}\" WHERE \"Id\" = @id";
        AddParameter(command, "@id", id);

        try
        {
            return await command.ExecuteNonQueryAsync(ct) > 0;
        }
        catch (SqliteException exception)
        {
            throw new ConflictException("Không thể xóa bản ghi đang được dữ liệu khác tham chiếu.", exception);
        }
    }

    private static bool TryGetTable(string table, out string tableName, out string[] columns)
    {
        foreach (var entry in EditableColumns)
        {
            if (string.Equals(entry.Key, table, StringComparison.OrdinalIgnoreCase))
            {
                tableName = entry.Key;
                columns = entry.Value;
                return true;
            }
        }
        tableName = string.Empty;
        columns = [];
        return false;
    }

    private static void ValidateValues(Dictionary<string, JsonElement> values, string[] allowedColumns)
    {
        if (values.Keys.Any(key => !allowedColumns.Contains(key, StringComparer.Ordinal)))
            throw new BadRequestException("One or more fields cannot be edited.");
        if (values.Count == 0 || values.Values.Any(value => value.ValueKind is JsonValueKind.Undefined or JsonValueKind.Null))
            throw new BadRequestException("Provide non-null values for editable fields.");
    }

    private static object? ToValue(JsonElement value) => value.ValueKind switch
    {
        JsonValueKind.String => value.GetString(),
        JsonValueKind.Number when value.TryGetInt64(out var number) => number,
        JsonValueKind.Number => value.GetDecimal(),
        JsonValueKind.True => true,
        JsonValueKind.False => false,
        _ => value.GetRawText()
    };

    private static void AddParameter(DbCommand command, string name, object? value)
    {
        var parameter = command.CreateParameter();
        parameter.ParameterName = name;
        parameter.Value = value ?? DBNull.Value;
        command.Parameters.Add(parameter);
    }
}
