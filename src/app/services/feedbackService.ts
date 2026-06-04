import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../../firebase";

export const submitFeedback = async (type: string, description: string) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const feedbackRef = collection(db, "feedback");
    await addDoc(feedbackRef, {
      userId: user.uid,
      type,
      description,
      status: "new",
      submittedAt: serverTimestamp(),
    });
    console.log("Feedback submitted successfully");
    return { success: true };
  } catch (error) {
    console.error("Error submitting feedback:", error);
  }
};
