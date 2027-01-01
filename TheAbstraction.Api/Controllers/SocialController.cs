using System.Security.Claims;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TheAbstraction.Application.Commands.Social;
using TheAbstraction.Application.DTOs.Social;
using TheAbstraction.Application.Queries.Social;

namespace TheAbstraction.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/social")]
public class SocialController(IMediator mediator) : ControllerBase
{
    private string CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("UserId")
        ?? throw new UnauthorizedAccessException("User ID claim is missing");

    [HttpGet("feed")]
    public async Task<IActionResult> Feed([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
    {
        if (page < 1 || pageSize is < 1 or > 100) return BadRequest(new { error = "page must be positive and pageSize must be between 1 and 100" });
        return Ok(await mediator.Send(new GetSocialFeedQuery(CurrentUserId, page, pageSize), ct));
    }

    [HttpPost("posts")]
    [RequestSizeLimit(105 * 1024 * 1024)]
    public async Task<IActionResult> CreatePost([FromForm] string? content, [FromForm] string? title, [FromForm] List<IFormFile>? images, CancellationToken ct)
    {
        var uploads = new List<PostImageUpload>();
        if (images is not null)
        {
            foreach (var image in images)
            {
                await using var stream = new MemoryStream();
                await image.CopyToAsync(stream, ct);
                uploads.Add(new PostImageUpload(image.FileName, image.ContentType, stream.ToArray()));
            }
        }
        return Ok(await mediator.Send(new CreateSocialPostCommand(CurrentUserId, content ?? string.Empty, title ?? string.Empty, uploads), ct));
    }

    [HttpPut("posts/{postId}")]
    public async Task<IActionResult> UpdatePost(string postId, [FromBody] UpdatePostRequest request, CancellationToken ct) =>
        Ok(await mediator.Send(new UpdateSocialPostCommand(CurrentUserId, postId, request.Content ?? string.Empty), ct));

    [HttpGet("users/{userId}/posts")]
    public async Task<IActionResult> UserPosts(string userId, CancellationToken ct) =>
        Ok(await mediator.Send(new GetSocialUserPostsQuery(CurrentUserId, userId), ct));

    [HttpGet("posts/{postId}/images/{imageId}")]
    public async Task<IActionResult> GetPostImage(string postId, string imageId, CancellationToken ct)
    {
        var image = await mediator.Send(new GetSocialPostImageQuery(CurrentUserId, postId, imageId), ct);
        return image is null ? NotFound() : File(image.Data, image.ContentType, image.FileName);
    }

    [HttpDelete("posts/{postId}")]
    public async Task<IActionResult> DeletePost(string postId, CancellationToken ct) =>
        await mediator.Send(new DeleteSocialPostCommand(CurrentUserId, postId), ct) ? NoContent() : NotFound();

    [HttpGet("posts/{postId}/comments")]
    public async Task<IActionResult> GetComments(string postId, CancellationToken ct) =>
        Ok(await mediator.Send(new GetSocialCommentsQuery(postId), ct));

    [HttpPost("posts/{postId}/comments")]
    public async Task<IActionResult> CreateComment(string postId, [FromBody] CreateCommentRequest request, CancellationToken ct) =>
        Ok(await mediator.Send(new CreateSocialCommentCommand(CurrentUserId, postId, request.Content), ct));

    [HttpDelete("comments/{commentId}")]
    public async Task<IActionResult> DeleteComment(string commentId, CancellationToken ct) =>
        await mediator.Send(new DeleteSocialCommentCommand(CurrentUserId, commentId), ct) ? NoContent() : NotFound();

    [HttpPost("posts/{postId}/like")]
    public async Task<IActionResult> Like(string postId, CancellationToken ct)
    {
        await mediator.Send(new SetSocialPostLikeCommand(CurrentUserId, postId, true), ct);
        return NoContent();
    }

    [HttpDelete("posts/{postId}/like")]
    public async Task<IActionResult> Unlike(string postId, CancellationToken ct)
    {
        await mediator.Send(new SetSocialPostLikeCommand(CurrentUserId, postId, false), ct);
        return NoContent();
    }

    [HttpGet("friends")]
    public async Task<IActionResult> Friends(CancellationToken ct) =>
        Ok(await mediator.Send(new GetSocialFriendsQuery(CurrentUserId), ct));

    [HttpGet("friends/search")]
    public async Task<IActionResult> SearchFriends([FromQuery] string q, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(q) || q.Trim().Length < 2) return BadRequest(new { error = "Search query must contain at least 2 characters" });
        return Ok(await mediator.Send(new SearchSocialUsersQuery(CurrentUserId, q), ct));
    }

    [HttpGet("friends/requests")]
    public async Task<IActionResult> FriendRequests(CancellationToken ct) =>
        Ok(await mediator.Send(new GetSocialFriendRequestsQuery(CurrentUserId), ct));

    [HttpPost("friends/{userId}/requests")]
    public async Task<IActionResult> SendFriendRequest(string userId, CancellationToken ct)
    {
        await mediator.Send(new SendFriendRequestCommand(CurrentUserId, userId), ct);
        return Accepted();
    }

    [HttpPost("friends/requests/{requesterId}/accept")]
    public async Task<IActionResult> AcceptFriendRequest(string requesterId, CancellationToken ct)
    {
        await mediator.Send(new AcceptFriendRequestCommand(CurrentUserId, requesterId), ct);
        return NoContent();
    }

    [HttpDelete("friends/{userId}")]
    public async Task<IActionResult> RemoveFriendship(string userId, CancellationToken ct) =>
        await mediator.Send(new RemoveFriendshipCommand(CurrentUserId, userId), ct) ? NoContent() : NotFound();

    [HttpGet("chats/{userId}/messages")]
    public async Task<IActionResult> Messages(string userId, [FromQuery] int take = 50, CancellationToken ct = default)
    {
        if (take is < 1 or > 100) return BadRequest(new { error = "take must be between 1 and 100" });
        return Ok(await mediator.Send(new GetSocialMessagesQuery(CurrentUserId, userId, take), ct));
    }

    [HttpPost("chats/{userId}/messages")]
    public async Task<IActionResult> SendMessage(string userId, [FromBody] CreatePostRequest request, CancellationToken ct) =>
        Ok(await mediator.Send(new SendSocialMessageCommand(CurrentUserId, userId, request.Content), ct));
}
