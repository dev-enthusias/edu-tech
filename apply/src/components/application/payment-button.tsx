"use client";

import { useRouter } from "next/navigation";
// import { InterswitchPay } from "react-interswitch";

const PaymentButton = () => {
    const trxID = Date.now().toString();
    const amount = String(+"100" * 100);
    const router = useRouter();

    const paymentParameters = {
        merchantCode: "MX104269",
        payItemID: "7655264",
        customerEmail: "z1eproduct@gmail.com",
        text: "Pay Now",
        mode: "LIVE",
        transactionReference: trxID,
        redirectURL: `https://apply.akscons.edu.ng/me/payments/${trxID}/${amount}`,
        amount: amount,
        style: {
            width: "200px",
            height: "40px",
            border: "none",
            color: "#fff",
            borderRadius: "5px",
            backgroundColor: "#192f59",
            cursor: "pointer",
            "&:hover": {
                backgroundColor: "#1f375a",
            },
        },
        callback: (response: any) => {
            console.log("response: ", response);
            router.push(`/me/payments/${trxID}/${amount}`);
        },
    };

    return <>Hello World</>;
    // return <InterswitchPay {...paymentParameters} />;
};

export default PaymentButton;
