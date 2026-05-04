import { supabase } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Get all users for recipient selection
    const { data: users, error } = await supabase
      .from("users")
      .select("id, name, email");

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch users" },
        { status: 500 }
      );
    }

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Error in GET /api/fulfillments:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      fulfillmentId,
      title,
      sentToUserId,
      sentToUserName,
      draft,
      senderUserId,
      senderName,
      senderRole,
    } = await request.json();

    const recipientUserId = Number(sentToUserId);
    const senderId = senderUserId ? Number(senderUserId) : null;

    if (!recipientUserId || !fulfillmentId) {
      return NextResponse.json(
        { error: "Missing required fields: sentToUserId and fulfillmentId" },
        { status: 400 }
      );
    }

    // Get sender info for notification
    const { data: senderData } = await supabase
      .from("users")
      .select("id, name, email")
      .eq("id", senderId)
      .single();

    // Create notification for recipient
    const notificationTitle = "Шинэ биелэлт илгээгдсэн";
    const notificationMessage = `${senderName || "Хэрэглэгч"} "Биелэлт илгээх" хэсгээс ${title} биелэлтийг танд илгээлээ.`;

    const { error: notificationError } = await supabase
      .from("notifications")
      .insert({
        user_id: recipientUserId,
        title: notificationTitle,
        message: notificationMessage,
        type: "fulfillment",
        link: "/manager/notifications",
        is_read: false,
      });

    if (notificationError) {
      console.error("Error creating notification:", notificationError);
      // Continue even if notification fails
    }

    return NextResponse.json(
      {
        success: true,
        message: "Биелэлт амжилттай илгээгдлээ",
        notification: {
          userId: recipientUserId,
          userName: sentToUserName,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in POST /api/fulfillments:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
