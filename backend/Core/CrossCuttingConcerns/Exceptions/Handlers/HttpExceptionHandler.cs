using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Core.CrossCuttingConcerns.Exceptions.HttpProblemDetails;
using Core.CrossCuttingConcerns.Exceptions.Types;

namespace Core.CrossCuttingConcerns.Exceptions.Handlers;

public class HttpExceptionHandler : ExceptionHandler, IHttpExceptionHandler
{
    protected override ProblemDetails HandleException(Exception exception)
    {
        ProblemDetails problemDetails = exception switch
        {
            BusinessException businessException => new BusinessProblemDetails(businessException.Message),
            ValidationException validationException => new CustomValidationProblemDetails(
                validationException.Errors.Select(error => new ValidationFailureDetails
                {
                    Property = error.PropertyName,
                    Error = error.ErrorMessage
                })),
            AuthorizationException authorizationException => new AuthorizationProblemDetails(authorizationException.Message),
            NotFoundException notFoundException => new NotFoundProblemDetails(notFoundException.Message),
            _ => new InternalServerErrorProblemDetails(exception.Message)
        };

        return problemDetails;
    }
} 