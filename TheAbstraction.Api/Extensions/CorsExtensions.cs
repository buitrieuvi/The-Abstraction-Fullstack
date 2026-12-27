namespace TheAbstraction.Api.Extensions;

public static class CorsExtensions
{
    public const string PolicyName = "CorsPolicy";

    public static IServiceCollection AddFrontendCors(this IServiceCollection services, IConfiguration configuration)
    {
        var origins = configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["https://localhost:7219"];

        return services.AddCors(options => options.AddPolicy(PolicyName, policy =>
            policy.WithOrigins(origins).AllowAnyMethod().AllowAnyHeader().AllowCredentials()));
    }
}
