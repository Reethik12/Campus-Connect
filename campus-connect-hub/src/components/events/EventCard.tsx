import React from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users } from "lucide-react";
import { format } from "date-fns";
import { Event } from "@/lib/mockData";

interface EventCardProps {
  event: Event;
  showActions?: boolean;
}

const categoryStyles: Record<string, string> = {
  Technology: "bg-blue-50 text-blue-700 border-blue-200",
  Cultural: "bg-purple-50 text-purple-700 border-purple-200",
  Sports: "bg-orange-50 text-orange-700 border-orange-200",
  Business: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Academic: "bg-gray-50 text-gray-700 border-gray-200",
};

const EventCard: React.FC<EventCardProps> = ({
  event,
  showActions = true,
}) => {
  const isClosed =
    event.currentParticipants >= event.maxParticipants;

  const filledPercent =
    event.maxParticipants > 0
      ? (event.currentParticipants / event.maxParticipants) * 100
      : 0;

  const eventDate =
    event.date ? new Date(event.date) : null;

  return (
    <Card
      className={`group overflow-hidden border transition ${
        isClosed ? "opacity-80" : "hover:shadow-lg"
      }`}
    >
      {/* IMAGE */}
      <div className="relative h-44 w-full overflow-hidden">
        <img
          src={event.image}
          alt={event.title}
          className={`h-full w-full object-cover transition-transform duration-300 ${
            isClosed
              ? "grayscale blur-[1px]"
              : "group-hover:scale-[1.03]"
          }`}
        />

        <Badge
          variant="outline"
          className={`absolute left-3 top-3 text-xs ${
            categoryStyles[event.category] || categoryStyles.Academic
          }`}
        >
          {event.category}
        </Badge>

        {isClosed && (
          <span className="absolute right-3 top-3 rounded bg-red-600 px-2 py-1 text-xs text-white">
            Closed
          </span>
        )}
      </div>

      {/* CONTENT */}
      <CardContent className="space-y-3 p-5">
        <h3 className="line-clamp-2 text-base font-semibold">
          {event.title}
        </h3>

        <p className="line-clamp-2 text-sm text-muted-foreground">
          {event.description}
        </p>

        {/* META */}
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span>
              {eventDate
                ? format(eventDate, "dd MMM yyyy")
                : "Date TBA"}{" "}
              • {event.time}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="truncate">
              {event.organizingCollege}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <span>
              {event.currentParticipants}/{event.maxParticipants} registered
            </span>
          </div>
        </div>

        {/* PROGRESS */}
        <div className="h-1.5 w-full rounded-full bg-secondary">
          <div
            className={`h-full rounded-full ${
              isClosed ? "bg-red-500" : "bg-primary"
            }`}
            style={{ width: `${filledPercent}%` }}
          />
        </div>
      </CardContent>

      {/* ACTION */}
      {showActions && (
        <CardFooter className="border-t bg-secondary/20 p-4">
          {isClosed ? (
            <Button size="sm" className="w-full" disabled>
              Registration Closed
            </Button>
          ) : (
            <Button asChild size="sm" className="w-full">
              <Link to={`/student/events/${event.id}`}>
                View Event
              </Link>
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
};

export default EventCard;
