# My Ids Asset

**Attachment 1 is a visual reference for the dashboard design, not a static layout to copy literally.**

Please implement the following interactive behaviors:

**1. Interactive Building Information (Client Site, Warehouse, Repair Centre)**

- The map should initially display only the three buildings, roads, trucks, and location labels.
- Do NOT permanently display the Total Parts, Available, or Broken Parts information panels.
- When the user moves their mouse over a particular building, display a floating information panel associated with that building.
- The panel should fade in smoothly and show the relevant inventory summary for that specific location.
- When the mouse moves away from the building, the panel should fade out and disappear.
- Each building should display its own corresponding data, not the same shared inventory numbers.

**2. Interactive Component Summary Donut Chart**

- Display the donut chart and component category legend by default.
- Do NOT permanently display the detailed Display Modules or other component breakdown information as a separate popup.
- When the user hovers over an individual segment of the donut chart, display a tooltip or floating detail card.
- The tooltip should show the selected component category, quantity, and percentage.
- Highlight the selected segment subtly and use a smooth fade-in animation.
- When the mouse leaves the chart segment, hide the tooltip smoothly.

**3. General Interaction Principle**

The dashboard should remain clean and uncluttered by default.

Detailed information should appear contextually only when the user interacts with the relevant building or chart segment.

Use intuitive hover effects, smooth transitions, and clear visual feedback.

On touch devices, provide equivalent tap-to-reveal behavior.

attachment 2 is the client site building model, 3 is the warehouse, 4 is the repair centre, 5 is the road

I have provided the models in 2-6 attachment I want it to be exactly like attachment 1 (size, how its arrange, position, coordinate, component etc) make it interactive  (read the script)

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://my-ids-asset.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/75b899c9-87cd-4050-ab92-89f7d398333a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
