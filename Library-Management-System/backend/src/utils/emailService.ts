import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Email configuration
interface EmailConfig {
    host: string;
    port: number;
    secure: boolean;
    auth: {
        user: string;
        pass: string;
    };
}

// Email data interface
interface EmailData {
    to: string;
    subject: string;
    text?: string;
    html?: string;
}

// Create a transporter with environment variables
const createTransporter = () => {
    const config: EmailConfig = {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: Number(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
            user: process.env.EMAIL_USER || '',
            pass: process.env.EMAIL_PASS || ''
        }
    };

    return nodemailer.createTransport(config);
};

// Send email function
const sendEmail = async (emailData: EmailData): Promise<boolean> => {
    try {
        const transporter = createTransporter();

        // Verify connection configuration
        await transporter.verify();

        // Send email
        const info = await transporter.sendMail({
            from: `"Library Management System" <${process.env.EMAIL_USER}>`,
            to: emailData.to,
            subject: emailData.subject,
            text: emailData.text,
            html: emailData.html
        });

        console.log(`Email sent: ${info.messageId}`);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};

// Generate HTML content for overdue books notification
const generateOverdueEmailContent = (
    readerName: string,
    books: Array<{ title: string; author: string; dueDate: Date }>
): { text: string; html: string } => {
    // Plain text version
    let textContent = `Dear ${readerName},\n\n`;
    textContent += `This is a reminder that you have ${books.length} overdue book(s) from our library.\n\n`;
    textContent += 'Book Details:\n';
    
    books.forEach((book, index) => {
        const formattedDate = new Date(book.dueDate).toLocaleDateString();
        textContent += `${index + 1}. "${book.title}" by ${book.author} - Due date: ${formattedDate}\n`;
    });
    
    textContent += '\nPlease return these books as soon as possible to avoid additional fees.\n\n';
    textContent += 'Thank you,\nLibrary Management Team';

    // HTML version
    let htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #4a4a4a;">Library Book Return Reminder</h2>
            <p>Dear <strong>${readerName}</strong>,</p>
            <p>This is a reminder that you have <strong>${books.length}</strong> overdue book(s) from our library.</p>
            <h3 style="color: #d9534f;">Overdue Books:</h3>
            <table style="width: 100%; border-collapse: collapse;">
                <tr style="background-color: #f2f2f2;">
                    <th style="padding: 8px; text-align: left; border: 1px solid #ddd;">Title</th>
                    <th style="padding: 8px; text-align: left; border: 1px solid #ddd;">Author</th>
                    <th style="padding: 8px; text-align: left; border: 1px solid #ddd;">Due Date</th>
                </tr>
    `;

    books.forEach(book => {
        const formattedDate = new Date(book.dueDate).toLocaleDateString();
        htmlContent += `
                <tr>
                    <td style="padding: 8px; text-align: left; border: 1px solid #ddd;">${book.title}</td>
                    <td style="padding: 8px; text-align: left; border: 1px solid #ddd;">${book.author}</td>
                    <td style="padding: 8px; text-align: left; border: 1px solid #ddd;">${formattedDate}</td>
                </tr>
        `;
    });

    htmlContent += `
            </table>
            <p style="margin-top: 20px;">Please return these books as soon as possible to avoid additional fees.</p>
            <p style="margin-top: 30px;">Thank you,<br>Library Management Team</p>
        </div>
    `;

    return { text: textContent, html: htmlContent };
};

export { sendEmail, generateOverdueEmailContent };