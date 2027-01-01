using System.Text.Json;
using MediatR;
using TheAbstraction.Application.Common.Interfaces;

namespace TheAbstraction.Application.Commands.AdminDatabase;

public record CreateAdminDatabaseRowCommand(string Table, Dictionary<string, JsonElement> Values) : IRequest<string?>;
public record UpdateAdminDatabaseRowCommand(string Table, string Id, Dictionary<string, JsonElement> Values) : IRequest<bool?>;
public record DeleteAdminDatabaseRowCommand(string Table, string Id) : IRequest<bool?>;

public class CreateAdminDatabaseRowCommandHandler(IAdminDatabaseService service) : IRequestHandler<CreateAdminDatabaseRowCommand, string?>
{
    public Task<string?> Handle(CreateAdminDatabaseRowCommand request, CancellationToken cancellationToken) =>
        service.CreateRowAsync(request.Table, request.Values, cancellationToken);
}

public class UpdateAdminDatabaseRowCommandHandler(IAdminDatabaseService service) : IRequestHandler<UpdateAdminDatabaseRowCommand, bool?>
{
    public Task<bool?> Handle(UpdateAdminDatabaseRowCommand request, CancellationToken cancellationToken) =>
        service.UpdateRowAsync(request.Table, request.Id, request.Values, cancellationToken);
}

public class DeleteAdminDatabaseRowCommandHandler(IAdminDatabaseService service) : IRequestHandler<DeleteAdminDatabaseRowCommand, bool?>
{
    public Task<bool?> Handle(DeleteAdminDatabaseRowCommand request, CancellationToken cancellationToken) =>
        service.DeleteRowAsync(request.Table, request.Id, cancellationToken);
}
