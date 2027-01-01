using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;
using TheAbstraction.Api.Middleware;
using TheAbstraction.Application.Common.Exceptions;
using Xunit;

namespace TheAbstraction.UnitTests.Middleware;

public class ExceptionHandlingMiddlewareTests
{
    [Theory]
    [InlineData(typeof(BadRequestException), StatusCodes.Status400BadRequest)]
    [InlineData(typeof(ValidationException), StatusCodes.Status400BadRequest)]
    [InlineData(typeof(UnauthorizedAccessException), StatusCodes.Status401Unauthorized)]
    [InlineData(typeof(ForbiddenAccessException), StatusCodes.Status403Forbidden)]
    [InlineData(typeof(ForbiddenOperationException), StatusCodes.Status403Forbidden)]
    [InlineData(typeof(NotFoundException), StatusCodes.Status404NotFound)]
    [InlineData(typeof(ConflictException), StatusCodes.Status409Conflict)]
    [InlineData(typeof(InvalidOperationException), StatusCodes.Status500InternalServerError)]
    public async Task InvokeAsync_MapsExceptionToExpectedStatusCode(Type exceptionType, int expectedStatus)
    {
        var exception = (Exception)Activator.CreateInstance(exceptionType, "test error")!;
        var middleware = new ExceptionHandlingMiddleware(
            _ => throw exception,
            NullLogger<ExceptionHandlingMiddleware>.Instance);

        var context = new DefaultHttpContext();
        context.Response.Body = new MemoryStream();

        await middleware.InvokeAsync(context);

        Assert.Equal(expectedStatus, context.Response.StatusCode);
    }
}
