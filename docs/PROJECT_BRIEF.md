# Project: Little Math Adventure – Interactive Math Learning Game for Preschool Children

## 1. Project Objective

Build a beautiful, interactive, mobile-first math learning web application for children aged 3–4 years old.

The application must make learning mathematics feel like playing a fun adventure game rather than attending a classroom lesson.

The child should learn through:
- Colorful graphics and illustrations
- Cute cartoon characters and animals
- Interactive animations
- Drag-and-drop activities
- Touch interactions
- Voice instructions and sound effects
- Rewards, stars, badges, and celebrations
- Many examples and randomized challenges

The application must work on:
- Mobile phones
- Tablets
- Desktop computers
- Laptop browsers

## 2. Design and User Experience

Create a premium-quality preschool educational game.

Visual style:
- Cute 2D or 3D cartoon illustrations
- Bright pastel colors
- Rounded cards and buttons
- Friendly animals and characters
- Smooth animations and transitions
- Large icons and numbers
- Large touch-friendly interaction areas
- Beautiful backgrounds for each game world

Avoid:
- Complicated menus
- Too much text
- Small buttons
- Scary characters
- Negative feedback
- Competitive pressure
- Timers that make children anxious

Use audio instructions so children can understand activities without reading.

## 3. Main Application Pages

### Page 1: Welcome Screen
- Beautiful animated welcome screen
- Application logo: Little Math Adventure
- Cute mascot character
- Start Playing button
- English / Khmer language selector
- Parent Mode button

### Page 2: Adventure Map

Create four colorful learning worlds:

1. Fruit Garden – Addition
2. Animal Forest – Subtraction
3. Toy Factory – Multiplication
4. Candy Party – Division

Each world has:
- Illustrated background
- Animated characters
- Level selection
- Progress indicators
- Stars and rewards
- Locked/unlocked levels

### Page 3: Game Screen

Each game should display:
- Large mathematical question
- Animated objects
- Voice instructions
- Three large answer choices or interactive objects
- Replay audio button
- Hint button
- Home button
- Progress indicator

When the child answers correctly:
- Play a happy sound.
- Show stars and confetti.
- Character performs a happy animation.
- Say "Amazing!", "Wonderful!", or equivalent Khmer encouragement.
- Automatically continue to the next question.

When the child answers incorrectly:
- Never display a harsh error message.
- Say "Let's try again!"
- Give a visual hint.
- Allow another attempt.

## 4. Mathematics Curriculum

Build four complete modules with many randomized examples.

### Module A: Addition (+)

Theme: Fruit Garden.

Teach addition using visual objects.

Examples:
- 1 apple + 1 apple
- 1 banana + 2 bananas
- 2 oranges + 1 orange
- 2 strawberries + 2 strawberries
- 3 flowers + 1 flower
- 4 stars + 1 star

Activities:
1. Count and add.
2. Drag objects together.
3. Choose the correct total.
4. Help animals collect fruit.
5. Find the missing number.
6. Complete fruit basket challenges.

Show objects moving together and the total increasing.

### Module B: Subtraction (-)

Theme: Hungry Animals.

Teach subtraction using objects disappearing or being taken away.

Examples:
- 3 apples - 1 apple
- 4 bananas - 2 bananas
- 5 stars - 1 star
- 5 candies - 3 candies
- 4 ducks - 1 duck

Activities:
1. Count objects.
2. Remove objects by touching them.
3. Count what remains.
4. Help animals eat food.
5. Choose the correct remaining number.
6. Complete animal challenges.

Animate objects disappearing when removed.

### Module C: Multiplication (×)

Theme: Toy Factory.

Introduce multiplication as repeated groups.

Examples:
- 2 baskets with 2 balls each.
- 2 plates with 3 cookies each.
- 3 boxes with 2 toys each.
- 2 trees with 2 birds each.
- 3 groups with 3 flowers each.

Activities:
1. Count objects in groups.
2. Put equal numbers of toys into baskets.
3. Match groups with their total.
4. Build toy collections.
5. Count all objects together.

Start with visual grouping before introducing the multiplication symbol.

### Module D: Division (÷)

Theme: Candy Party.

Introduce division through equal sharing.

Examples:
- Share 2 candies between 2 animals.
- Share 4 apples between 2 friends.
- Share 6 cookies between 2 plates.
- Share 4 flowers between 4 children.
- Share 6 toys between 3 baskets.

Activities:
1. Drag candies to friends.
2. Share toys equally.
3. Count objects each friend receives.
4. Identify equal and unequal groups.
5. Help animals prepare a party.

Focus on equal sharing rather than formal division calculations.

## 5. Additional Mini Games

Create at least these six mini-games:

1. Count the Animals – count ducks, rabbits, cats, and birds.
2. Fruit Basket – drag fruits into baskets.
3. Number Matching – match numbers with object quantities.
4. Missing Number – complete simple number sequences.
5. Find the Difference – identify how many objects disappeared.
6. Treasure Hunt – solve five questions to unlock a treasure chest.

Each mini-game must have multiple randomized questions.

## 6. Difficulty and Progression

Create progressive difficulty:

- Level 1: Numbers 1–3
- Level 2: Numbers 1–5
- Level 3: Numbers 1–10
- Level 4: Simple addition
- Level 5: Simple subtraction
- Level 6: Visual multiplication
- Level 7: Visual division
- Level 8: Mixed math adventure

Allow parents to adjust difficulty.

Never force children to advance if they are not ready.

## 7. Rewards System

Create:
- Star collection
- Animal stickers
- Character outfits
- Virtual toys
- Treasure chests
- Celebration animations
- Achievement badges

Reward effort and participation, not just correct answers.

Avoid punishment, losing lives, or negative scoring.

## 8. Parent Dashboard

Create a protected parent area.

Features:
- View completed activities.
- View progress by operation.
- See correct and incorrect attempts.
- View favorite games.
- Adjust difficulty.
- Enable/disable sound.
- Select English or Khmer.
- Reset progress.
- Set optional daily play duration.

Do not collect unnecessary personal information about the child.

Store progress locally on the device initially. No child account or public leaderboard is needed.

## 9. Technical Requirements

Recommended technology:
- Next.js
- TypeScript
- Tailwind CSS
- Framer Motion for animations
- Lucide icons
- Local storage for progress
- Responsive design
- Web Audio API or audio assets for sound effects
- Text-to-speech or recorded voice instructions

Build reusable components:
- GameCard
- Character
- NumberDisplay
- ObjectGroup
- AnswerButton
- ProgressStars
- RewardAnimation
- VoiceInstruction
- ParentDashboard

Mathematical questions must be generated dynamically instead of hardcoding only a few questions.

Ensure answers are mathematically correct.

Support touch, mouse, and keyboard interactions.

Optimize images and animations for low-end mobile devices.

## 10. Quality Requirements

The final application must:
- Be fully functional, not just a UI prototype.
- Have all four mathematical operations.
- Include many examples and challenges.
- Have working interactions and animations.
- Support mobile, tablet, and desktop.
- Have a consistent visual design.
- Provide audio guidance.
- Save learning progress.
- Include parent controls.
- Be easy for a 3–4-year-old child to navigate independently.

Build the complete application with sample content and test every game before considering it finished.