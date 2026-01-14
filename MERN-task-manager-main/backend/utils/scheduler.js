const cron = require('node-cron');
const Task = require('../models/Task');
const nodemailer = require('nodemailer');

// Email configuration
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

const sendTaskEmail = async (email, description, dueDate) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'You Have Been Assigned a Task',
    html: `
      <h2>You Have Been Assigned a Task</h2>
      <p>This is your task: <strong>${description}</strong></p>
      <p>You should finish it within the due date: <strong>${new Date(dueDate).toLocaleString()}</strong></p>
      <p>Good luck!</p>
    `
  };
  
  try {
    await transporter.sendMail(mailOptions);
    console.log('Email sent successfully');
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

const sendReminderEmail = async (email, description, dueDate) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Reminder: Task Due in 3 Days',
    html: `
      <h2 style="color: #4a90e2;">📋 Reminder</h2>
      <p>Your task <strong>"${description}"</strong> end time <strong>${new Date(dueDate).toLocaleString()}</strong> is going to end within 3 days.</p>
      <p>Keep it in mind and work on it. Complete the task before the due date.</p>
      <p>Make sure you are working on it and able to finish it within the due date.</p>
    `
  };
  
  try {
    await transporter.sendMail(mailOptions);
    console.log('Reminder email sent successfully to:', email);
  } catch (error) {
    console.error('Error sending reminder email:', error.message);
  }
};

const sendAlertEmail = async (email, description, dueDate) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'ALERT: Task Due Date Reminder - 24 Hours Left!',
    html: `
      <h2 style="color: #ff6b6b;">⚠️ ALERT</h2>
      <p>This is to inform you that your due date for the task <strong>"${description}"</strong> is now going to end on <strong>${new Date(dueDate).toLocaleString()}</strong>.</p>
      <p style="color: #ff6b6b; font-weight: bold;">So finish your task fast, hurry up!</p>
      <p>You have less than 24 hours remaining!</p>
    `
  };
  
  try {
    await transporter.sendMail(mailOptions);
    console.log('Alert email sent successfully to:', email);
  } catch (error) {
    console.error('Error sending alert email:', error.message);
  }
};

const checkTasksForReminders = async () => {
  try {
    const now = new Date();
    const seventyTwoHoursFromNow = new Date(now.getTime() + 72 * 60 * 60 * 1000);
    const seventyTwoHoursMinusOneMinute = new Date(now.getTime() + (72 * 60 * 60 * 1000) - (1 * 60 * 1000));

    // Find tasks due exactly in 72 hours (within 1 minute window)
    const tasks = await Task.find({
      dueDate: {
        $gte: seventyTwoHoursMinusOneMinute,
        $lte: seventyTwoHoursFromNow
      },
      email: { $exists: true, $ne: null, $ne: '' }
    });

    console.log(`Found ${tasks.length} tasks requiring reminder emails`);

    for (const task of tasks) {
      await sendReminderEmail(task.email, task.description, task.dueDate);
    }
  } catch (error) {
    console.error('Error checking tasks for reminders:', error);
  }
};

const checkTasksForAlerts = async () => {
  try {
    const now = new Date();
    const twentyFourHoursFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const twentyFourHoursMinusOneMinute = new Date(now.getTime() + (24 * 60 * 60 * 1000) - (1 * 60 * 1000));

    // Find tasks due exactly in 24 hours (within 1 minute window)
    const tasks = await Task.find({
      dueDate: {
        $gte: twentyFourHoursMinusOneMinute,
        $lte: twentyFourHoursFromNow
      },
      email: { $exists: true, $ne: null, $ne: '' }
    });

    console.log(`Found ${tasks.length} tasks requiring alert emails`);

    for (const task of tasks) {
      await sendAlertEmail(task.email, task.description, task.dueDate);
    }
  } catch (error) {
    console.error('Error checking tasks for alerts:', error);
  }
};

// Run every minute to check for tasks
const startScheduler = () => {
  cron.schedule('* * * * *', () => {
    console.log('Checking for tasks requiring emails...');
    checkTasksForReminders();
    checkTasksForAlerts();
  });
  
  console.log('Task scheduler started - checking every minute for reminders and alerts');
};

module.exports = { startScheduler, sendTaskEmail };