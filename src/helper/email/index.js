import nodemailer from "nodemailer";

export const serviceSendEmail = async (to, subject, text, attachments) => {
    // const { to, subject, text, html, attachments } = emailData;

    // if (!to || !subject || (!text && !html)) {
    //     throw new Error("Parameter 'to', 'subject', dan 'text' atau 'html' diperlukan.");
    // }

    const transporter = nodemailer.createTransport({
        // host: process.env.EMAIL_USER,
        // port: 587,
        // secure: false,
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        },
    });

    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to,
            subject,
            text,
            html: "<h1>Attached Document</h1><p>Please find the attached file below.</p>",
            attachments,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Email berhasil dikirim: %s", info.messageId);
        return { success: true, message: "Email berhasil dikirim", messageId: info.messageId };
    } catch (error) {
        console.error("Gagal mengirim email:", error);
        throw new Error("Gagal mengirim email.");
    }
};

export const serviceSendEmailRegistrationMitra = async (data) => {
    try {


        const HTML_TEMPLATE = (text) => {
            return `
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Template Email</title>
                <style>
                    /* Gaya CSS Anda bisa ditempatkan di sini */
                    body {
                        font-family: Arial, sans-serif;
                        background-color: #317EC4;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        background-color: #ffffff;
                        padding: 20px;
                        border-radius: 5px;
                        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
                    }
                    h1 {
                        color: #333;
                    }
                    p {
                        font-size: 16px;
                        line-height: 1.6;
                        color: #666;
                    }
                    .button {
                        display: inline-block;
                        padding: 10px 20px;
                        background-color: #317EC4 !important;
                        color: #259eae;
                        text-decoration: none;
                        border-radius: 4px;
                    }
                </style>
            </head>
            <body>
                <div>
                    <p>Halo ${text.name},
                    <p>Selamat datang di website Human Capital Management Scala.
                    <p>Kami senang bisa membantu Anda dalam pengelolaan bisnis Anda.<br>
                    <p>Akun kamu sudah berhasil dibuat dan berikut kami sampaikan beberapa informasi untuk kamu bisa Login dan menjelajahi fitur kami.<br>
                    <h1 style="font-size:16px !important">Email : ${text.email} </h1>
                    <h1 style="font-size:16px !important"> Password : ${text.password}</h1>
               <p>Silahkan login ke website dengan klik tombol ini</p> <br>
                 <a href="https://hcms.productscala.online/login" style="color:#FFFFFF" class="button">Login</a> <br><br>

                <p>Atau bisa juga dengan link sebagai berikut: <br>
               <p> https://hcms.productscala.online/login <br>
                    <p>Terima kasih dan selamat menjelajah!<br>
                  <p> Go Digital, Go With us!<br>
                </div>
            </body>
            </html>
              `;

        }

        const transporter = nodemailer.createTransport({
            host: "mail.productscala.online",
            port: 465,
            secure: true,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
        })

        const mailDetails = {
            from: `Registrasi <${process.env.EMAIL_USER}>`, // sender address
            to: data.email, // receiver email
            subject: 'Selamat Datang di Situs Kami ', // Subject line
            html: HTML_TEMPLATE(data),
        }

        const send = await transporter.sendMail(mailDetails);
        console.log(send, 'send')

        if (send) {
            return ({ error: null, message: 'success' })
        } else {
            return ({ error: true, message: 'gagal kirim email' })
        }
    } catch (error) {
        console.error("Gagal mengirim email:", error);
        throw new Error("Gagal mengirim email.");

    }
}

export const serviceSendEmailForgetAdmin = async (data) => {
    try {


        const HTML_TEMPLATE = (text) => {
            return `
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Template Email</title>
                <style>
                    /* Gaya CSS Anda bisa ditempatkan di sini */
                    body {
                        font-family: Arial, sans-serif;
                        background-color:rgb(255, 255, 255);
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        background-color: #ffffff;
                        padding: 20px;
                        border-radius: 5px;
                        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
                    }
                    h1 {
                        color: #333;
                    }
                    p {
                        font-size: 16px;
                        line-height: 1.6;
                        color: #666;
                    }
                    .button {
                        display: inline-block;
                        padding: 10px 20px;
                        background-color:rgb(191, 0, 0) !important;
                        color:rgb(252, 251, 251);
                        text-decoration: none;
                        border-radius: 4px;
                    }
                </style>
            </head>
            <body>
                <div>
                    <p>Halo ${text.name},
                    <p>Selamat datang di website Human Capital Management Scala.
                    <p>Kami senang bisa membantu Anda dalam pengelolaan bisnis Anda.<br>
                    <p>Password kamu sudah berhasil direset dan berikut kami sampaikan beberapa informasi untuk kamu bisa Login dan menjelajahi fitur kami.<br>
                    <h1 style="font-size:16px !important">Email : ${text.email} </h1>
                    <h1 style="font-size:16px !important"> Password : ${text.password}</h1>
               <p>Silahkan login ke website dengan klik tombol ini</p> <br>
                 <a href="https://admin-rework-new.scalastaging.online/login" style="color:#FFFFFF" class="button">Login</a> <br><br>

                <p>Atau bisa juga dengan link sebagai berikut: <br>
               <p> https://admin-rework-new.scalastaging.online/login <br>
                    <p>Terima kasih dan selamat menjelajah!<br>
                  <p> Go Digital, Go With us!<br>
                </div>
            </body>
            </html>
              `;

        }

        const transporter = nodemailer.createTransport({
            host: "mail.productscala.online",
            port: 465,
            secure: true,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
        })

        const mailDetails = {
            from: `Forget Password <${process.env.EMAIL_USER}>`, // sender address
            to: data.email, // receiver email
            subject: 'Lupa Password ', // Subject line
            html: HTML_TEMPLATE(data),
        }

        const send = await transporter.sendMail(mailDetails);
        console.log(send, 'send')

        if (send) {
            return ({ error: null, message: 'success' })
        } else {
            return ({ error: true, message: 'gagal kirim email' })
        }
    } catch (error) {
        console.error("Gagal mengirim email:", error);
        throw new Error("Gagal mengirim email.");

    }
}
