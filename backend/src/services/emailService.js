const nodemailer = require('nodemailer');

// Configure email transporter
// In production, use SendGrid or another email service
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Alternative for SendGrid (recommended for production)
// const sgMail = require('@sendgrid/mail');
// sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendWelcomeEmail = async (email, name) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Welcome to Artist Streaming Platform!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to Artist Streaming Platform!</h2>
          <p>Hi ${name},</p>
          <p>Thanks for joining our platform! We're excited to have you here.</p>

          <div style="margin: 30px 0; padding: 20px; background-color: #f5f5f5; border-radius: 5px;">
            ${process.env.USER_TYPE === 'artist' ? `
              <h3>As an Artist:</h3>
              <ul>
                <li>Create and manage live streaming events</li>
                <li>Set ticket prices (free or paid)</li>
                <li>Track your earnings in real-time</li>
                <li>Engage with your audience via chat</li>
              </ul>
            ` : `
              <h3>As a Fan:</h3>
              <ul>
                <li>Discover amazing live streams</li>
                <li>Purchase or get free tickets</li>
                <li>Join live events and chat with artists</li>
                <li>Support your favorite creators</li>
              </ul>
            `}
          </div>

          <p>
            <a href="${process.env.FRONTEND_URL}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Get Started
            </a>
          </p>

          <p>If you have any questions, feel free to reach out to our support team.</p>
          <p>Happy streaming!</p>
          <p>The Artist Streaming Platform Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${email}`);
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
};

const sendTicketConfirmation = async (email, userName, eventTitle, eventDate, ticketPrice) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Ticket Confirmation: ${eventTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Ticket Purchase Confirmation</h2>
          <p>Hi ${userName},</p>
          <p>Thank you for your ticket purchase! Your spot is reserved for:</p>

          <div style="margin: 30px 0; padding: 20px; background-color: #f5f5f5; border-radius: 5px;">
            <h3 style="margin-top: 0;">${eventTitle}</h3>
            <p><strong>Date:</strong> ${new Date(eventDate).toLocaleString()}</p>
            <p><strong>Amount Paid:</strong> ${ticketPrice > 0 ? '$' + ticketPrice.toFixed(2) : 'Free'}</p>
            <p style="margin-bottom: 0;"><strong>Confirmation ID:</strong> #${Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
          </div>

          <p>You'll be able to access the stream using your account on the day of the event.</p>

          <p>
            <a href="${process.env.FRONTEND_URL}/my-tickets" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View My Tickets
            </a>
          </p>

          <p>Questions? Check your ticket details in your account.</p>
          <p>The Artist Streaming Platform Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Ticket confirmation email sent to ${email}`);
  } catch (error) {
    console.error('Error sending ticket confirmation:', error);
  }
};

const sendEventReminder = async (email, userName, eventTitle, eventDate) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Reminder: ${eventTitle} is starting soon!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Event Starting Soon!</h2>
          <p>Hi ${userName},</p>
          <p>Reminder: The event you have a ticket for is starting soon!</p>

          <div style="margin: 30px 0; padding: 20px; background-color: #fff3cd; border-radius: 5px; border-left: 4px solid #ffc107;">
            <h3 style="margin-top: 0;">${eventTitle}</h3>
            <p><strong>Starts at:</strong> ${new Date(eventDate).toLocaleString()}</p>
          </div>

          <p>Make sure you're ready to join! The stream will be available to ticket holders.</p>

          <p>
            <a href="${process.env.FRONTEND_URL}/event/${Math.random()}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Join Event
            </a>
          </p>

          <p>See you there!</p>
          <p>The Artist Streaming Platform Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Event reminder email sent to ${email}`);
  } catch (error) {
    console.error('Error sending event reminder:', error);
  }
};

const sendEventCreationNotification = async (email, artistName, eventTitle) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `New Event Created: ${eventTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Event Created Successfully!</h2>
          <p>Hi ${artistName},</p>
          <p>Your new event has been created and is now visible to your audience.</p>

          <div style="margin: 30px 0; padding: 20px; background-color: #d4edda; border-radius: 5px;">
            <h3 style="margin-top: 0;">${eventTitle}</h3>
            <p>Your event is live and fans can start purchasing tickets or registering for free spots.</p>
          </div>

          <p>
            <a href="${process.env.FRONTEND_URL}/dashboard" style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View in Dashboard
            </a>
          </p>

          <p>Track ticket sales and manage your event from your artist dashboard.</p>
          <p>Good luck with your stream!</p>
          <p>The Artist Streaming Platform Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Event creation notification sent to ${email}`);
  } catch (error) {
    console.error('Error sending event creation notification:', error);
  }
};

module.exports = {
  sendWelcomeEmail,
  sendTicketConfirmation,
  sendEventReminder,
  sendEventCreationNotification
};
