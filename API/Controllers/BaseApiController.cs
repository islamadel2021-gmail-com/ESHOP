using API.RequesHelpers;
using Core.Entities;
using Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class BaseApiController : ControllerBase
{
    protected async Task<ActionResult> CreatePagedResult<T>(IGenericRepository<T> repo, ISpecification<T> spec, int pageSize, int pageIndex) where T : BaseEntity
    {
        var items = await repo.GetAllWithSpec(spec);
        var count = await repo.CountAsync(spec);
        var pagination = new Pagination<T>(pageIndex, pageSize, count, items);
        return Ok(pagination);
    }

    protected async Task<ActionResult> CreatePagedResult<T, TDto>(IGenericRepository<T> repo, ISpecification<T> spec, int pageSize, int pageIndex, Func<T, TDto> ToDto) where T : BaseEntity, IDtoConvertible
    {
        var items = await repo.GetAllWithSpec(spec);
        var count = await repo.CountAsync(spec);
        var dtoItems = items.Select(ToDto).ToList();
        var pagination = new Pagination<TDto>(pageIndex, pageSize, count, dtoItems);
        return Ok(pagination);
    }
}
