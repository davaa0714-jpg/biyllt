import { supabase } from "@/lib/supabase";

export async function getUnreadNotificationCount(userId: number): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('id')
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) {
      console.error('Error fetching notification count:', error);
      return 0;
    }

    return data?.length || 0;
  } catch (error) {
    console.error('Error fetching notification count:', error);
    return 0;
  }
}

export async function createNotification(
  userId: number,
  title: string,
  message: string,
  type: string = "info",
  link?: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        message,
        type,
        link,
        is_read: false,
      });

    if (error) {
      console.error('Error creating notification:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error creating notification:', error);
    return false;
  }
}

export async function notifyManagers(
  managerIds: number[],
  title: string,
  message: string,
  type: string = "info",
  link?: string
): Promise<void> {
  for (const managerId of managerIds) {
    await createNotification(managerId, title, message, type, link);
  }
}

export async function notifyTeamMembersAboutMeeting(
  teamId: number | null,
  meetingTitle: string,
  organizerId: number
): Promise<void> {
  try {
    let userIds: number[] = [];

    if (teamId) {
      // Get all team members
      const { data: teamMembers, error } = await supabase
        .from('team_members')
        .select('user_id')
        .eq('team_id', teamId);

      if (error) {
        console.error('Error fetching team members:', error);
        return;
      }

      userIds = teamMembers?.map(tm => tm.user_id) || [];
    } else {
      // If no team, get all users except organizer
      const { data: allUsers, error } = await supabase
        .from('users')
        .select('id')
        .neq('id', organizerId);

      if (error) {
        console.error('Error fetching users:', error);
        return;
      }

      userIds = allUsers?.map(u => u.id) || [];
    }

    if (userIds.length === 0) {
      console.warn('No users found to notify about meeting');
      return;
    }

    // Notify all users except the organizer
    const notificationPromises = userIds
      .filter(userId => userId !== organizerId)
      .map(userId =>
        createNotification(
          userId,
          'Шинэ хурал нэмэгдсэн',
          `"${meetingTitle}" гэсэн шинэ хурал үүсэгдлээ`,
          'meeting'
        )
      );

    const results = await Promise.allSettled(notificationPromises);
    
    const failures = results.filter(r => r.status === 'rejected');
    if (failures.length > 0) {
      console.error(`Failed to send ${failures.length} notifications:`, failures);
    } else {
      console.log(`Successfully notified ${userIds.length - 1} users about new meeting`);
    }
  } catch (error) {
    console.error('Error notifying team members about meeting:', error);
  }
}
