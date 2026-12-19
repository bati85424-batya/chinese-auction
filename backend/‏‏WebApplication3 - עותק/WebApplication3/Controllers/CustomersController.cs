using Microsoft.AspNetCore.Mvc;
using WebApplication3.DTOs;
using WebApplication3.Services;

[Route("api/[controller]")]
[ApiController]
public class CustomersController : ControllerBase
{
    private readonly ICustomerService _service;
    private readonly IWinnerService _winnerService;

    public CustomersController(ICustomerService service, IWinnerService winnerService)
    {
        _service = service;
        _winnerService = winnerService;
    }

    [HttpPost]
    public async Task<ActionResult> Post(CustomerDto dto)
    {
        var winners = await _winnerService.GetAllWinnersAsync();
        if (winners.Any())
            return BadRequest("ההגרלה כבר בוצעה, לא ניתן להירשם");

        return Ok(await _service.AddAsync(dto));
    }

    [HttpGet]
    public async Task<ActionResult> GetAll() => Ok(await _service.GetAllAsync());
}
