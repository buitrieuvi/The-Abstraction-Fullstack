using TheAbstraction.Api.Extensions;
using static TheAbstraction.Api.Extensions.CorsExtensions;

using TheAbstraction.Api.Hubs;
using TheAbstraction.Api.Middleware;
using TheAbstraction.Application;
using TheAbstraction.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSignalR();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddHttpContextAccessor();

builder.Services.AddApplicationServices();
builder.Services.AddInfrastructure(builder.Configuration);

// Phải gọi sau AddInfrastructure: AddIdentity đặt scheme mặc định là cookie.
builder.Services.AddJwtAuthentication(builder.Configuration);
builder.Services.AddFrontendCors(builder.Configuration);
builder.Services.AddSwaggerWithJwt();

var app = builder.Build();

await app.InitializeDatabaseAsync();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseMiddleware<ExceptionHandlingMiddleware>();
app.UseCors(CorsExtensions.PolicyName);
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<ChatHub>("/hubs/chat").RequireAuthorization();

app.Run();

public partial class Program { }
