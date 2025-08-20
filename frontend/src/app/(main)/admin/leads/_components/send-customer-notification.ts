// Helper function to send notifications to customers
export async function sendCustomerNotification(
  customerEmail: string,
  notificationData: {
    title: string;
    message: string;
    type: string;
    priority?: 'low' | 'medium' | 'high';
    data?: Record<string, any>;
  },
) {
  try {
    // First, find the customer's user ID by email
    const userResponse = await fetch(
      `/api/users/find-by-email?email=${encodeURIComponent(customerEmail)}`,
    );

    if (!userResponse.ok) {
      console.log('ℹ️ Customer not found or not registered:', customerEmail);
      return null; // Customer might not be registered yet
    }

    const userData = await userResponse.json();
    const customerUserId = userData.userId;

    // Send notification to the customer
    const notificationResponse = await fetch('/api/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: customerUserId,
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type,
        priority: notificationData.priority || 'medium',
        data: notificationData.data,
      }),
    });

    if (notificationResponse.ok) {
      console.log('✅ Customer notification sent successfully');
      return true;
    } else {
      console.error('❌ Failed to send customer notification');
      return false;
    }
  } catch (error) {
    console.error('❌ Error sending customer notification:', error);
    return false;
  }
}
