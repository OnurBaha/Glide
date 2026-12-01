using Microsoft.AspNetCore.Http;

namespace Core.CrossCuttingConcerns.Exceptions.Handlers;

public interface IHttpExceptionHandler
{
    Task HandleExceptionAsync(Exception exception, HttpResponse response);
} 