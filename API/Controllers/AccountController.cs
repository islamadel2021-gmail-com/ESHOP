using System.Security.Claims;
using API.DTOs;
using API.Extensions;
using Core.Entities;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

public class AccountController(SignInManager<AppUser> signInManager) : BaseApiController
{
    [HttpPost("register")]
    public async Task<ActionResult> Register(RegisterDTO registerDTO)
    {
        var user = new AppUser
        {
            FirstName = registerDTO.FirstName,
            LastName = registerDTO.LastName,
            Email = registerDTO.Email,
            UserName = registerDTO.Email
        };

        var result = await signInManager.UserManager.CreateAsync(user, registerDTO.Password);
        await signInManager.UserManager.AddToRoleAsync(user, "Member");

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
            {
                ModelState.AddModelError(error.Code, error.Description);
            }
            return ValidationProblem();
        }
        return Ok();
    }

    [Authorize]
    [HttpGet("logout")]
    public async Task<ActionResult> Logout()
    {
        await signInManager.SignOutAsync();

        return NoContent();
    }

    [HttpGet("user-info")]
    public async Task<ActionResult> GetUserInfo()
    {
        if (User.Identity?.IsAuthenticated == false) return NoContent();

        var user = await signInManager.UserManager.GetUserByEmailWithAddress(User);

        return Ok(new
        {
            user.FirstName,
            user.LastName,
            user.Email,
            Address = user.Address.ToDTO(),
            Roles = User.FindFirstValue(ClaimTypes.Role)
        });
    }

    [HttpGet("auth-status")]
    public ActionResult GetAuthState()
    {
        return Ok(new { IsAuthenticated = User.Identity?.IsAuthenticated ?? false });
    }

    [Authorize]
    [HttpPost("address")]
    public async Task<ActionResult<Address>> CreateOrUpdateAddress(AddressDTO addressDTO)
    {
        var user = await signInManager.UserManager.GetUserByEmailWithAddress(User);

        if (user.Address == null)
        {
            user.Address = addressDTO.ToEntity();
        }
        else
        {
            user.Address.UpdateFromDTO(addressDTO);
        }
        var result = await signInManager.UserManager.UpdateAsync(user);

        if (!result.Succeeded) return BadRequest("Problem updating address");

        return Ok(user.Address.ToDTO());
    }

    [HttpPost("google-login")]
    public async Task<ActionResult> GoogleLogin(GoogleUserDTO googleUserDTO)
    {
        var settings = new GoogleJsonWebSignature.ValidationSettings
        {
            Audience = ["224215015066-4os640p496ucr84mduj810e6i1llrfml.apps.googleusercontent.com"]
        };
        var result = await GoogleJsonWebSignature.ValidateAsync(googleUserDTO.IdToken, settings);
        if (result == null) return BadRequest("Invalid token");
        var user = new AppUser
        {
            Id = googleUserDTO.Id,
            FirstName = googleUserDTO.FirstName,
            LastName = googleUserDTO.LastName,
            Email = googleUserDTO.Email,
            UserName = googleUserDTO.Email
        };

        var resultUser = await signInManager.UserManager.FindByIdAsync(user.Id);
        if (resultUser == null)
        {
            await signInManager.UserManager.CreateAsync(user);
            await signInManager.UserManager.AddToRoleAsync(user, "Member");
            await signInManager.SignInAsync(user, isPersistent: false);
        }
        else
        {
            await signInManager.SignInAsync(resultUser, isPersistent: false);
        }
        return Ok(resultUser);
    }
}
