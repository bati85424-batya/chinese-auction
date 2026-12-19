using Microsoft.AspNetCore.Mvc;
using WebApplication3.Services;
using WebApplication3.DTOs;
using Microsoft.AspNetCore.Authorization;

namespace WebApplication3.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "manager")]

    public class WinnersController : ControllerBase
    {
        private readonly IWinnerService _winnerService;

        public WinnersController(IWinnerService winnerService)
        {
            _winnerService = winnerService;
        }

        // הפעלת הגרלה למתנה ספציפית
        [HttpPost("draw/{giftId}")]
        public async Task<ActionResult<WinnerDto>> DrawWinner(int giftId)
        {
            var winner = await _winnerService.DrawWinnerAsync(giftId);
            if (winner == null)
            {
                return NotFound("לא נמצאו משתתפים להגרלה זו או שהמתנה לא קיימת.");
            }
            return Ok(winner);
        }

        // קבלת כל הזוכים שכבר קיימים במערכת
        [HttpGet]
        public async Task<ActionResult<List<WinnerDto>>> GetAllWinners()
        {
            var winners = await _winnerService.GetAllWinnersAsync();
            return Ok(winners);
        }
    }
}