using System.Text.Json;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TheAbstraction.Application.Commands.AdminDatabase;
using TheAbstraction.Application.Queries.AdminDatabase;

namespace TheAbstraction.Api.Controllers;

[ApiController]
[Authorize(Roles = "admin,Administrator")]
[Route("api/v1/admin/database")]
public sealed class AdminDatabaseController(IMediator mediator) : ControllerBase
{
    [HttpGet("tables")]
    public async Task<IActionResult> Tables(CancellationToken ct) =>
        Ok(await mediator.Send(new GetAdminDatabaseTablesQuery(), ct));

    [HttpGet("{table}")]
    public async Task<IActionResult> Rows(string table, [FromQuery] int take = 100, CancellationToken ct = default)
    {
        var result = await mediator.Send(new GetAdminDatabaseRowsQuery(table, take), ct);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("{table}")]
    public async Task<IActionResult> Create(string table, [FromBody] Dictionary<string, JsonElement> values, CancellationToken ct)
    {
        var id = await mediator.Send(new CreateAdminDatabaseRowCommand(table, values), ct);
        return id is null ? NotFound() : CreatedAtAction(nameof(Rows), new { table }, new { id });
    }

    [HttpPut("{table}/{id}")]
    public async Task<IActionResult> Update(string table, string id, [FromBody] Dictionary<string, JsonElement> values, CancellationToken ct)
    {
        var updated = await mediator.Send(new UpdateAdminDatabaseRowCommand(table, id, values), ct);
        return updated == true ? NoContent() : NotFound();
    }

    [HttpDelete("{table}/{id}")]
    public async Task<IActionResult> Delete(string table, string id, CancellationToken ct)
    {
        var deleted = await mediator.Send(new DeleteAdminDatabaseRowCommand(table, id), ct);
        return deleted == true ? NoContent() : NotFound();
    }
}
