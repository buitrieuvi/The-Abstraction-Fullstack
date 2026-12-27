using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using TheAbstraction.Application.Common.Interfaces;
using TheAbstraction.Infrastructure.Services;

namespace TheAbstraction.Api.Extensions;

public static class AuthExtensions
{
    public static IServiceCollection AddJwtAuthentication(this IServiceCollection services, IConfiguration configuration)
    {
        string Required(string name) => configuration[$"Jwt:{name}"] is { Length: > 0 } value
            ? value
            : throw new InvalidOperationException($"Jwt:{name} is missing.");

        var key = Required("Key");
        var issuer = Required("Issuer");
        var audience = Required("Audience");
        var expiryMinutes = Required("ExpiryMinutes");

        if (Encoding.UTF8.GetByteCount(key) < 32)
            throw new InvalidOperationException("Jwt:Key must contain at least 32 bytes.");

        services.AddSingleton<ITokenGenerator>(new TokenGenerator(key, issuer, audience, expiryMinutes));

        services
            .AddAuthentication(options =>
            {
                options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = issuer,
                    ValidAudience = audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
                    ClockSkew = TimeSpan.Zero
                };
                // SignalR gửi token qua query string khi dùng WebSocket.
                options.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        var token = context.Request.Query["access_token"];
                        if (!string.IsNullOrEmpty(token) && context.Request.Path.StartsWithSegments("/hubs/chat"))
                            context.Token = token;
                        return Task.CompletedTask;
                    }
                };
            });

        return services;
    }
}
