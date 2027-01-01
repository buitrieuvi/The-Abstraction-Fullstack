using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TheAbstraction.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddSocialPostsTitle : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Title",
                table: "SocialPosts",
                type: "TEXT",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Title",
                table: "SocialPosts");
        }
    }
}
