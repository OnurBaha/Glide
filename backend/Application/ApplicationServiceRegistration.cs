using System.Reflection;
using Core.Application.Authorization;
using Core.Application.Pipelines.Validation;
using Core.Application.Rules;
using Core.Security;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace Application;

public static class ApplicationServiceRegistration
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        var assembly = Assembly.GetExecutingAssembly();

        services.AddHttpContextAccessor();
        services.AddHttpClient("AiProxy", client =>
        {
            client.Timeout = TimeSpan.FromSeconds(45);
        });

        services.AddScoped<ITokenHelper, JwtHelper>();

        services.AddValidatorsFromAssembly(assembly);

        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssembly(assembly);
            cfg.AddOpenBehavior(typeof(AuthorizationBehavior<,>));
            cfg.AddOpenBehavior(typeof(RequestValidationBehavior<,>));
        });

        // Auto-register all BaseBusinessRules subclasses (Clean Architecture / SOLID)
        AddSubClassesOfType(services, assembly, typeof(BaseBusinessRules));

        return services;
    }

    private static void AddSubClassesOfType(IServiceCollection services, Assembly assembly, Type baseType)
    {
        var types = assembly.GetTypes()
            .Where(t => t.IsSubclassOf(baseType) && !t.IsAbstract);

        foreach (var type in types)
            services.AddScoped(type);
    }
}
