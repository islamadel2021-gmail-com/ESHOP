using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class ProductDTO
{
    [Required]
    public string Name { get; set; } = string.Empty;
    [Required]
    public string ArabicName { get; set; } = string.Empty;
    [Required]
    public string Description { get; set; } = string.Empty;
    [Required]
    public string ArabicDescription { get; set; } = string.Empty;
    [Range(1, double.MaxValue, ErrorMessage = "Price should be greater than 1")]
    public decimal Price { get; set; }
    [Required]
    public string PictureUrl { get; set; } = string.Empty;
    [Required]
    public string Type { get; set; } = string.Empty;
    [Required]
    public string Brand { get; set; } = string.Empty;
    [Range(1, int.MaxValue, ErrorMessage = "Quantity in stock must be at least 1")]
    public int QuantityInStock { get; set; }
}
