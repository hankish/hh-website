---
type: image
title: This Website
images:
- src: ../media/hh-website-all-shapes.png
  alt: HH Website - All Shapes
  description: All of the site's content is pulled on page load from Contentful's API. It comes as a single big JSON object. You can see the code here (https://github.com/hankish/hh-website/blob/master/src/hh-content.js). Each of the main pages is augmented with style information which assigns it a spectrum color, a shape and a shape size/offset which all adds up to the mishmash you see on the home page. The shape hover animation is very simplistic, just a right margin that gets applied dynamically. The code is kind of a kludge but you can see it somewhere near here (https://github.com/hankish/hh-website/blob/master/src/home-view.js#L332).
- src: ../media/hh-website-triangles.png
  alt: HH Website - Triangles
  description: These little graphics are made with the css-doodle library, which is so deeply cool that you should check it out immediately (https://css-doodle.com). I made three different doodles, one for each page shape, each built so that it can take any of the 7 spectrum colors. You can see the code here (https://github.com/hankish/hh-website/blob/master/src/hh-doodle.js).
- src: ../media/hh-website-circles.png
  alt: HH Website - Circles
  description: The doodles are randomized so they look slightly different each time the page is loaded. They all have hover state animations and some of them also change based on your cursor location.
- src: ../media/hh-website-squares.png
  alt: HH Website - Squares
  description: The upper rainbow nav is visible at mobile widths. It only shows the colors which have pages associated with them.
- src: ../media/hh-website-rainbow-nav.png
  alt: HH Website - Rainbow Nav
  description: The left rainbow nav is visible at desktop widths. It shows all of the main pages along with their corresponding colors and shapes. One fun thing is that the offset values from the main page are used again here, so the relative widths of the bars are the same as the positions of shapes on the home screen.
contentfulId: 10ksoKtu6xyjC9gMEiR59b
---

The site you're looking at now is a a single-page javascript app built with lit-element-based web components. You can click the link in the right sidebar to see the source code. Building it was a lot of fun! Open the gallery for a technical walkthrough.
