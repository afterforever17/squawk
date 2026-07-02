using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Squawk.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddBadgeTargetGroupKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "isHidden",
                table: "Achievements",
                newName: "IsHidden");

            migrationBuilder.AddColumn<string>(
                name: "TargetGroupKey",
                table: "Badges",
                type: "TEXT",
                maxLength: 32,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "TargetGroupKey",
                table: "Badges");

            migrationBuilder.RenameColumn(
                name: "IsHidden",
                table: "Achievements",
                newName: "isHidden");
        }
    }
}
