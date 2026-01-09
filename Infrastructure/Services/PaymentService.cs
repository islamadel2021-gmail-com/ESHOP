using System;
using Core.Entities;
using Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Stripe;

namespace Infrastructure.Services;

public class PaymentService(IConfiguration config, ICartService cartService, IUnitOfWork unit) : IPaymentService
{
    public async Task<ShoppingCart?> CreateOrUpdatePaymentIntent(string cartId)
    {
        StripeConfiguration.ApiKey = config["StripeSettings:SecretKey"];
        var cart = await cartService.GetCartAsync(cartId);
        if (cart == null) return null;
        var shippingPrice = 0m;
        if (cart.DeliveryMethodId.HasValue)
        {
            var deliveryMethod = await unit.Repository<DeliveryMethod>().GetByIdAsync((int)cart.DeliveryMethodId);
            if (deliveryMethod == null) return null;
            shippingPrice = deliveryMethod.Price;
        }
        foreach (var item in cart.Items)
        {
            var productItem = await unit.Repository<Core.Entities.Product>().GetByIdAsync(item.Id);
            if (productItem == null) return null;
            if (item.Price != productItem.Price)
            {
                item.Price = productItem.Price;
            }
        }

        var total = (long)cart.Items.Sum(i => i.Quantity * i.Price);
        if (cart.Coupon != null)
        {
            total = await ApplyDiscountAsync(cart.Coupon, total) + (long)shippingPrice * 100;
        }
        else
        {
            total += (long)shippingPrice * 100;
        }

        var service = new PaymentIntentService();
        PaymentIntent? intent = null;
        if (string.IsNullOrEmpty(cart.PaymentIntentId))
        {
            var options = new PaymentIntentCreateOptions
            {
                Amount = total,
                Currency = "egp",
                PaymentMethodTypes = ["card"]
            };
            intent = await service.CreateAsync(options);
            cart.PaymentIntentId = intent.Id;
            cart.ClientSecret = intent.ClientSecret;
        }
        else
        {
            var options = new PaymentIntentUpdateOptions
            {
                Amount = total,
            };
            await service.UpdateAsync(cart.PaymentIntentId, options);
        }
        await cartService.SetCartAsync(cart);
        return cart;
    }

    public async Task<string> RefundPayment(string paymentIntentId)
    {
        StripeConfiguration.ApiKey = config["StripeSettings:SecretKey"];
        var refundOptions = new RefundCreateOptions
        {
            PaymentIntent = paymentIntentId
        };
        var refundService = new RefundService();
        var result = await refundService.CreateAsync(refundOptions);
        return result.Status;
    }

    private async Task<long> ApplyDiscountAsync(AppCoupon appCoupon,
    long amount)
    {
        var couponService = new Stripe.CouponService();
        var coupon = await couponService.GetAsync(appCoupon.Id);
        if (coupon.AmountOff.HasValue)
        {
            amount -= (long)coupon.AmountOff * 100;
        }
        if (coupon.PercentOff.HasValue)
        {
            var discount = amount * (coupon.PercentOff.Value / 100);
            amount -= (long)discount;
        }
        return amount;
    }
}
