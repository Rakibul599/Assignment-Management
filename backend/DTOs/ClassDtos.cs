using System.ComponentModel.DataAnnotations;
namespace AssignmentManagement.DTOs;
public class ClassDto
{
    [Required]
    public string Name { get; set; }
    public string Section { get; set; }
}