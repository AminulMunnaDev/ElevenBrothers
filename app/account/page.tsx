import { eq } from "drizzle-orm";
import { db } from "@/db";
import { playerRegistrations } from "@/db/schema";
import { getPlayerSession } from "@/lib/player-auth";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import PlayerPortalClient, {
  type PlayerRegistrationDTO,
} from "./PlayerPortalClient";

export const dynamic = "force-dynamic";

export default async function PlayerAccountPage() {
  const session = await getPlayerSession();

  let registration: PlayerRegistrationDTO | null = null;
  if (session) {
    const [row] = await db
      .select()
      .from(playerRegistrations)
      .where(eq(playerRegistrations.id, session.registrationId))
      .limit(1);

    if (row) {
      registration = {
        id: row.id,
        phone: row.phone,
        fullName: row.fullName,
        nickname: row.nickname,
        jerseyNumber: row.jerseyNumber,
        positionsShort: row.positionsShort,
        age: row.age,
        dateOfBirth: row.dateOfBirth,
        height: row.height,
        weight: row.weight,
        preferredFoot: row.preferredFoot,
        zone: row.zone,
        previousTeam: row.previousTeam,
        photo: row.photo,
        guardianContact: row.guardianContact,
        facebook: row.facebook,
        instagram: row.instagram,
        youtube: row.youtube,
        bkashReference: row.bkashReference,
        bkashSenderPhone: row.bkashSenderPhone,
        status: row.status,
        rejectionReason: row.rejectionReason,
        approvedPlayerId: row.approvedPlayerId,
        reviewedBy: row.reviewedBy,
        createdAt: row.createdAt.toISOString(),
      };
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-14">
      <div>
        <Badge variant="default">11 Brothers FC &middot; Player Portal</Badge>
        <KineticText
          as="h1"
          triggerOnScroll={false}
          className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
        >
          {registration ? "Player Registration Status" : "Player Sign Up & Login"}
        </KineticText>
        <p className="mt-3 max-w-2xl text-brand-snow/75">
          {registration
            ? "Track your bKash verification and official squad approval status in real time."
            : "Create your official player profile, submit your bKash reference number, and log in. Once our Admin or Zone Moderator verifies your payment, you will be added straight to the official Player List."}
        </p>
      </div>

      <PlayerPortalClient registration={registration} />
    </main>
  );
}
