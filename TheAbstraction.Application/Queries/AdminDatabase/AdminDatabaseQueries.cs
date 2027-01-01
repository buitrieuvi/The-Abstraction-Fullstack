using MediatR;
using TheAbstraction.Application.Common.Interfaces;

namespace TheAbstraction.Application.Queries.AdminDatabase;

public record GetAdminDatabaseTablesQuery : IRequest<IReadOnlyList<AdminTableSummaryDto>>;
public record GetAdminDatabaseRowsQuery(string Table, int Take) : IRequest<AdminTableRowsDto?>;

public class GetAdminDatabaseTablesQueryHandler(IAdminDatabaseService service) : IRequestHandler<GetAdminDatabaseTablesQuery, IReadOnlyList<AdminTableSummaryDto>>
{
    public Task<IReadOnlyList<AdminTableSummaryDto>> Handle(GetAdminDatabaseTablesQuery request, CancellationToken cancellationToken) =>
        service.GetTablesAsync(cancellationToken);
}

public class GetAdminDatabaseRowsQueryHandler(IAdminDatabaseService service) : IRequestHandler<GetAdminDatabaseRowsQuery, AdminTableRowsDto?>
{
    public Task<AdminTableRowsDto?> Handle(GetAdminDatabaseRowsQuery request, CancellationToken cancellationToken) =>
        service.GetRowsAsync(request.Table, request.Take, cancellationToken);
}
