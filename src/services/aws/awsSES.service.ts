import AWS from "./config";

const ses = new AWS.SES();

export const signupEmail = async (toEmail: string, userName: string) => {
  try {
    const message = `Welcome ${userName},

Welcome to ViewingNZ! You have successfully registered.

Use your credentials to log in to your account and start exploring!

The ViewingNZ Team`;

    const params = {
      Destination: {
        ToAddresses: [toEmail],
      },
      Message: {
        Body: {
          Text: {
            Charset: "UTF-8",
            Data: message,
          },
        },
        Subject: {
          Charset: "UTF-8",
          Data: "Welcome to ViewingNZ!",
        },
      },
      Source: process.env.AWS_SES_SENDER_EMAIL || "", // must be a verified sender
    };

    await ses.sendEmail(params).promise();
    console.log(`Welcome email sent to ${toEmail}`);
  } catch (error) {
    console.error("Error sending welcome email via SES:", error);
    throw new Error("Failed to send welcome email");
  }
};

export const signupPrivateListerEmail = async (
  toEmail: string,
  userName: string
) => {
  try {
    const message = `Welcome ${userName},

Welcome again to ViewingNZ! You have successfully registered as a Property Lister now.

The ViewingNZ Team`;

    const params = {
      Destination: {
        ToAddresses: [toEmail],
      },
      Message: {
        Body: {
          Text: {
            Charset: "UTF-8",
            Data: message,
          },
        },
        Subject: {
          Charset: "UTF-8",
          Data: "Welcome to ViewingNZ!",
        },
      },
      Source: process.env.AWS_SES_SENDER_EMAIL || "", // must be a verified sender
    };

    await ses.sendEmail(params).promise();
    console.log(`Welcome email sent to ${toEmail}`);
  } catch (error) {
    console.error("Error sending welcome email via SES:", error);
    throw new Error("Failed to send welcome email");
  }
};
