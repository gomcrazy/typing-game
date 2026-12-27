import { Router } from "express";

const router = Router();

router.post("/payment/confirm", async (req, res) => {
  const { paymentKey, orderId, amount } = req.body as {
    paymentKey?: string;
    orderId?: string;
    amount?: number;
  };

  if (!paymentKey || !orderId || amount === undefined) {
    res.status(400).json({ success: false, message: "필수 파라미터가 누락됐습니다." });
    return;
  }

  const secretKey = process.env["TOSS_SECRET_KEY"];
  if (!secretKey) {
    res.status(500).json({ success: false, message: "서버 설정 오류: TOSS_SECRET_KEY 미설정" });
    return;
  }

  const credentials = Buffer.from(`${secretKey}:`).toString("base64");

  try {
    const tossRes = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    });

    const data = await tossRes.json() as Record<string, unknown>;

    if (!tossRes.ok) {
      res.status(400).json({ success: false, message: (data["message"] as string) ?? "결제 확인 실패" });
      return;
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "결제 확인 중 오류가 발생했습니다." });
  }
});

export default router;
