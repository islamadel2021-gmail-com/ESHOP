using API.RequesHelpers;
using Core.Entities;
using Core.Interfaces;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    public class ProductsController(IUnitOfWork unit) : BaseApiController
    {
        [Cache(600)]
        [HttpGet] // api/products
        public async Task<ActionResult<IReadOnlyList<Product>>> GetProducts([FromQuery] ProductSpecParams productParams)
        {
            var spec = new ProductSpecification(productParams);
            return await CreatePagedResult(unit.Repository<Product>(), spec, productParams.PageSize, productParams.PageIndex);
        }

        [Cache(600)]
        [HttpGet("{id:int}")] // api/products/2
        public async Task<ActionResult<Product>> GetProduct(int id)
        {
            var product = await unit.Repository<Product>().GetByIdAsync(id);

            if (product == null) return NotFound();

            return product;
        }

        [InvalidateCache("api/products|")]
        [Authorize(Roles = "Admin")]
        [HttpPost] // api/products
        public async Task<ActionResult<Product>> CreateProduct(Product product)
        {
            unit.Repository<Product>().Add(product);
            if (await unit.Complete())
            {
                return CreatedAtAction("GetProduct", new { id = product.Id }, product);
            }
            return BadRequest("Product could not be created");
        }

        [InvalidateCache("api/products|")]
        [Authorize(Roles = "Admin")]
        [HttpPut("{id:int}")] // api/products/2
        public async Task<ActionResult> UpdateProduct(int id, Product product)
        {
            if (product.Id != id || !ProductExists(id))
                return BadRequest("Cannot update this product");

            unit.Repository<Product>().Update(product);
            if (await unit.Complete())
            {
                return NoContent();
            }
            return BadRequest("Product could not be updated");

        }

        [InvalidateCache("api/products|")]
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")] // api/products/2
        public async Task<ActionResult> DeleteProduct(int id)
        {
            var product = await unit.Repository<Product>().GetByIdAsync(id);
            if (product == null) return NotFound();
            unit.Repository<Product>().Delete(product);
            if (await unit.Complete())
            {
                return NoContent();
            }
            return BadRequest("Product could not be deleted");
        }

        [Cache(6000)]
        [HttpGet("brands")] // api/products/brands
        public async Task<ActionResult<IReadOnlyList<string>>> GetBrands()
        {
            return Ok(await unit.Repository<Product>().GetAllWithSpec(new BrandListSpecification()));
        }
        [Cache(6000)]
        [HttpGet("types")] // api/products/types
        public async Task<ActionResult<IReadOnlyList<string>>> GetTypes()
        {
            return Ok(await unit.Repository<Product>().GetAllWithSpec(new TypeListSpecification()));
        }

        private bool ProductExists(int id)
        {
            return unit.Repository<Product>().Exists(id);
        }
    }
}
