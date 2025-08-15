// Utility for generating downloadable ticket images
export const generateTicketImage = async (ticket) => {
  return new Promise((resolve, reject) => {
    try {
      // Check if canvas is supported
      if (!document.createElement("canvas").getContext) {
        throw new Error("Canvas not supported in this browser");
      }

      // Create canvas
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Failed to get canvas context");
      }

      // Set canvas dimensions (standard ticket size)
      canvas.width = 800;
      canvas.height = 400;

      // Load background image
      const backgroundImg = new Image();
      backgroundImg.crossOrigin = "anonymous";

      backgroundImg.onload = () => {
        try {
          // Draw background image
          ctx.drawImage(backgroundImg, 0, 0, canvas.width, canvas.height);

          // Continue with ticket content generation
          generateTicketContent();
        } catch (error) {
          reject(error);
        }
      };

      backgroundImg.onerror = () => {
        // Fallback: generate ticket without background image
        console.warn(
          "Failed to load background image, using gradient fallback"
        );
        try {
          // Create a gradient background as fallback
          const gradient = ctx.createLinearGradient(
            0,
            0,
            canvas.width,
            canvas.height
          );
          gradient.addColorStop(0, "#3b82f6");
          gradient.addColorStop(1, "#1e40af");
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Continue with ticket content generation
          generateTicketContent();
        } catch (error) {
          reject(error);
        }
      };

      // Function to generate ticket content (extracted for reuse)
      const generateTicketContent = () => {
        try {
          // Add semi-transparent overlay for better text readability
          ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Define grid areas (2/3 for info, 1/3 for QR)
          const infoWidth = (canvas.width * 2) / 3;
          const qrWidth = canvas.width / 3;

          // Draw info section background
          ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
          ctx.fillRect(20, 20, infoWidth - 40, canvas.height - 40);

          // Draw QR section background
          ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
          ctx.fillRect(infoWidth + 10, 20, qrWidth - 30, canvas.height - 40);

          // Set text styles
          ctx.fillStyle = "#1f2937";
          ctx.textAlign = "left";

          // Title
          ctx.font = "bold 28px Arial";
          ctx.fillText("FERRY TICKET", 40, 70);

          // Ticket code
          ctx.font = "bold 16px monospace";
          ctx.fillStyle = "#3b82f6";
          const ticketCode = ticket.ticket_code || "N/A";
          const formattedCode = ticketCode.replace(
            /(\w{3})(\w{8})(\w{4})/,
            "$1-$2-$3"
          );
          ctx.fillText(formattedCode, 40, 100);

          // Passenger information
          ctx.fillStyle = "#1f2937";
          ctx.font = "bold 18px Arial";
          ctx.fillText("Passenger Information:", 40, 140);

          ctx.font = "16px Arial";
          ctx.fillText(`Name: ${ticket.passenger_name || "N/A"}`, 40, 170);
          ctx.fillText(`Phone: ${ticket.passenger_phone || "N/A"}`, 40, 200);

          // Route information
          ctx.font = "bold 18px Arial";
          ctx.fillText("Route:", 40, 240);

          ctx.font = "16px Arial";
          const routeFrom = ticket.schedule?.route_from || "N/A";
          const routeTo = ticket.schedule?.route_to || "N/A";
          ctx.fillText(`${routeFrom} → ${routeTo}`, 40, 270);

          // Departure information
          ctx.font = "bold 18px Arial";
          ctx.fillText("Departure:", 40, 310);

          ctx.font = "16px Arial";
          const departureDate = ticket.schedule?.departure_date
            ? new Date(ticket.schedule.departure_date).toLocaleDateString(
                "id-ID",
                {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                }
              )
            : "N/A";
          const departureTime = ticket.schedule?.departure_time || "N/A";
          ctx.fillText(`${departureDate}`, 40, 340);
          ctx.fillText(`Time: ${departureTime}`, 40, 365);

          // Load and draw QR code
          if (ticket.qr_code) {
            const qrImg = new Image();
            qrImg.crossOrigin = "anonymous";

            qrImg.onload = () => {
              // Calculate QR code position (centered in right 1/3)
              const qrSize = 150;
              const qrX = infoWidth + (qrWidth - qrSize) / 2;
              const qrY = (canvas.height - qrSize) / 2;

              // Draw QR code
              ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

              // Add QR code label
              ctx.fillStyle = "#1f2937";
              ctx.font = "bold 14px Arial";
              ctx.textAlign = "center";
              ctx.fillText(
                "Scan QR Code",
                infoWidth + qrWidth / 2,
                qrY + qrSize + 25
              );
              ctx.fillText(
                "for Boarding",
                infoWidth + qrWidth / 2,
                qrY + qrSize + 45
              );

              // Convert canvas to blob and resolve
              canvas.toBlob(
                (blob) => {
                  resolve(blob);
                },
                "image/png",
                1.0
              );
            };

            qrImg.onerror = () => {
              // If QR code fails to load, still generate ticket without it
              ctx.fillStyle = "#6b7280";
              ctx.font = "14px Arial";
              ctx.textAlign = "center";
              ctx.fillText(
                "QR Code",
                infoWidth + qrWidth / 2,
                canvas.height / 2
              );
              ctx.fillText(
                "Not Available",
                infoWidth + qrWidth / 2,
                canvas.height / 2 + 20
              );

              canvas.toBlob(
                (blob) => {
                  resolve(blob);
                },
                "image/png",
                1.0
              );
            };

            // Set QR code source
            const qrCodeUrl = ticket.qr_code.startsWith("data:")
              ? ticket.qr_code
              : `data:image/png;base64,${ticket.qr_code}`;
            qrImg.src = qrCodeUrl;
          } else {
            // No QR code available
            ctx.fillStyle = "#6b7280";
            ctx.font = "14px Arial";
            ctx.textAlign = "center";
            ctx.fillText("QR Code", infoWidth + qrWidth / 2, canvas.height / 2);
            ctx.fillText(
              "Not Available",
              infoWidth + qrWidth / 2,
              canvas.height / 2 + 20
            );

            canvas.toBlob(
              (blob) => {
                resolve(blob);
              },
              "image/png",
              1.0
            );
          }
        } catch (error) {
          reject(error);
        }
      };

      // Set background image source
      backgroundImg.src = "/ChatGPT Image Aug 4, 2025, 04_28_42 AM(1).png";
    } catch (error) {
      reject(error);
    }
  });
};

// Function to download the generated ticket image
export const downloadTicketImage = async (ticket) => {
  try {
    const blob = await generateTicketImage(ticket);

    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ticket-${ticket.ticket_code || "unknown"}.png`;

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up
    URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    console.error("Error downloading ticket:", error);
    throw error;
  }
};
