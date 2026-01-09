using System;
using Core.Entities;
using Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

public class CouponController(ICouponService couponService) : BaseApiController
{
    [HttpGet("{code}")] // api/coupon/1234
    public async Task<ActionResult<AppCoupon>> ValidateCoupon(string code)
    {
        var coupon = await couponService.GetCouponFromPromoCode(code);
        if (coupon == null) return NotFound("Coupon not found");
        return coupon;
    }
}
