using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TheAbstraction.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddSocialPostImageStoragePath : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "StoragePath",
                table: "SocialPostImages",
                type: "TEXT",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StoragePath",
                table: "SocialPostImages");
        }
    }
}
