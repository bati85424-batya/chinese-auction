using Microsoft.AspNetCore.Mvc;
using WebApplication3.DTOs;
using WebApplication3.Services;
using Microsoft.AspNetCore.Authorization;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _service;
    private readonly IWinnerService _winnerService;

    public OrdersController(IOrderService service, IWinnerService winnerService)
    {
        _service = service;
        _winnerService = winnerService;
    }

    [HttpGet]
    public async Task<ActionResult> GetAll()
        => Ok(await _service.GetAllAsync());

    // יצירת הזמנה = Draft
    [HttpPost]
    public async Task<ActionResult> Post(OrderDto dto)
    {
        var winners = await _winnerService.GetAllWinnersAsync();
        if (winners.Any())
            return BadRequest("ההגרלה כבר בוצעה, לא ניתן לבצע רכישות");

        return Ok(await _service.CreateAsync(dto));
    }

    // אישור קניה רק אם Draft
    [HttpPut("confirm/{id}")]
    public async Task<ActionResult> ConfirmOrder(int id)
    {
        var result = await _service.ConfirmOrderAsync(id);
        if (!result)
            return BadRequest("לא ניתן לאשר הזמנה שאינה במצב Draft");

        return Ok();
    }

    // מחיקה רק אם Draft
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var result = await _service.DeleteAsync(id);
        if (!result)
            return BadRequest("לא ניתן למחוק הזמנה לאחר רכישה");

        return NoContent();
    }
    [HttpGet("{id}")]
    public async Task<ActionResult> GetById(int id)
    {
        var order = await _service.GetByIdAsync(id);
        if (order == null) return NotFound();
        return Ok(order);
    }
}
