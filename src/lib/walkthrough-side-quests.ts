type SideQuest = {
  id: string
  title: string
  reward: string
  directions: string
  age?: 'child' | 'adult'
  time?: 'day' | 'night'
  requires?: readonly string[]
  ownedReward?: string
  tokens?: number
  repeatable?: boolean
}

// Remake side activities without their own Atlas pin. Map collectibles use the Atlas dataset.
export const localDetours: Readonly<Record<string, readonly SideQuest[]>> = {
  'goron-city': [
    {
      id: 'hot-rodder', title: 'Stop the rolling Goron', age: 'child', requires: ['bombs'],
      reward: 'Bomb Bag upgrade (+10 bombs, up to 40)',
      directions: 'Get the Bomb Bag in Dodongo’s Cavern first. On the rolling Goron’s loop, find the sign inside the covered passage. Set or throw a bomb so it goes off as he passes the sign, then talk to him while he is stopped.',
    },
    {
      id: 'goron-tunic', title: 'Stop the small rolling Goron', age: 'adult', requires: ['bombs'],
      reward: 'Goron Tunic and access through Darunia’s room',
      directions: 'Time a bomb to stop the small Goron rolling around the city. Speak with him about the dragon and the Gorons to get the tunic.',
    },
    {
      id: 'giant-knife', title: 'Visit Medigoron', age: 'adult', requires: ['bombs'],
      reward: 'Giant’s Knife, a breakable two-handed sword',
      directions: 'Blast through the blocked passage to Medigoron’s shop. Bring 200 rupees if you want the knife. The adult trading quest also offers a durable two-handed sword.',
    },
  ],
  'hyrule-castle-town': [
    {
      id: 'stock-bugs', title: 'Stock up on bugs', age: 'child', repeatable: true,
      reward: 'Bottled Bug for soft-soil Skulltulas',
      directions: 'After the bottle errand, buy a bug from the Potion Shop for 30 rupees. Bring an empty bottle.',
    },
    {
      id: 'market-targets', title: 'Try the Market Shooting Gallery', age: 'child', time: 'day', requires: ['slingshot'],
      reward: 'Deku Seed Bag upgrade (+10 seeds, up to 50)',
      directions: 'Visit the shooting gallery on the northwest side of the square during the day. Hit every Rupee target with the slingshot.',
    },
    {
      id: 'bowling-upgrade', title: 'Win at Bombchu Bowling', age: 'child', requires: ['bombs'],
      reward: 'Bombchus and a Bomb Bag upgrade (+10 bombs, up to 40)',
      directions: 'Pass Bombchus through each target in the alley. In the remake the first win awards Bombchus and the second upgrades the bag. The later Piece of Heart has its own Atlas pin.',
    },
    {
      id: 'mask-trade', title: 'Complete the Happy Mask Shop trades', age: 'child', requires: ['zeldas-lullaby'],
      reward: 'Mask of Truth and access to the Goron, Zora, and Gerudo Masks',
      directions: 'After showing Zelda’s Letter at the mountain gate, borrow masks in Castle Town. Sell the Keaton Mask to the mountain gate guard, the Skull Mask to Skull Kid, the Spooky Mask to the graveyard boy, and the Bunny Hood to the Running Man. Pay the shopkeeper after each sale.',
    },
    {
      id: 'big-poes-ten', title: 'Bring in all ten Big Poes', age: 'adult', requires: ['epona', 'bow'],
      reward: 'Gold Rupee worth 200; the collector’s Bottle has its own Atlas pin',
      directions: 'Ride Epona through Hyrule Field, shoot Big Poes with arrows, bottle them, and sell them to the Poe Collector by Castle Town’s gate. Bring spare empty bottles.',
    },
  ],
  'lost-woods': [
    {
      id: 'woods-target', title: 'Hit the Lost Woods bullseye', age: 'child', requires: ['slingshot'],
      reward: 'Deku Seed Bag upgrade (+10 seeds, up to 50)',
      directions: 'At the target-practice clearing just right of the Kokiri Forest entrance, hit the center of the hanging target three times in a row.',
    },
    {
      id: 'scrub-sticks', title: 'Buy the stick pouch upgrade', age: 'child',
      reward: 'Deku Stick capacity upgrade (+10 sticks)',
      directions: 'Turn left twice from Kokiri Forest. Deflect the Business Scrub’s shot with your shield and buy the upgrade for 40 rupees.',
    },
    {
      id: 'scrub-nuts', title: 'Find the hidden nut seller', age: 'child', requires: ['bombs'],
      reward: 'Deku Nut capacity upgrade (+10 nuts)',
      directions: 'Bomb the boulder near the route to the Sacred Forest Meadow. Drop into the grotto, defeat the Business Scrub and bring 40 rupees for the upgrade.',
    },
    {
      id: 'stage-skull', title: 'Perform at the Forest Stage in the Skull Mask', age: 'child',
      reward: 'Deku Stick capacity upgrade (+10 sticks)',
      directions: 'Borrow the Skull Mask from the Happy Mask Shop. Enter the grotto in the clearing reached by going right, left, right, left, left from Kokiri Forest. Wear the mask on the stage.',
    },
    {
      id: 'stage-truth', title: 'Perform at the Forest Stage in the Mask of Truth', age: 'child',
      reward: 'Deku Nut capacity upgrade (+10 nuts)',
      directions: 'Finish the Happy Mask Shop trades, bring the Mask of Truth to the Forest Stage grotto, and wear it on the stage.',
    },
  ],
  'sacred-forest-meadow': [
    {
      id: 'meadow-fairy', title: 'Bottle a fairy', repeatable: true,
      reward: 'Bottled Fairy that revives Link',
      directions: 'Near the stairs at the far end of the maze, turn back toward the ruins and look for the hole by the ladder. Drop in and catch a fairy with an empty bottle.',
    },
  ],
  'kakariko-village': [
    {
      id: 'wallet-10', title: 'Claim the first Skulltula House reward', tokens: 10,
      reward: 'Adult’s Wallet (holds 500 rupees)',
      directions: 'Talk to the freed family member in the House of Skulltula.',
    },
    {
      id: 'echo-20', title: 'Claim the 20-token Skulltula House reward', tokens: 20,
      reward: 'Echo Gem',
      directions: 'Return to the House of Skulltula and speak to the freed family member.',
    },
    {
      id: 'wallet-30', title: 'Claim the 30-token Skulltula House reward', tokens: 30,
      reward: 'Giant’s Wallet (holds 1,000 rupees)',
      directions: 'Return to the House of Skulltula and speak to the freed family member.',
    },
    {
      id: 'targets-kakariko', title: 'Try the Kakariko Shooting Gallery', age: 'adult', requires: ['bow'],
      reward: 'Quiver upgrade (+10 arrows, up to 50)',
      directions: 'Go to the village shooting gallery and hit every Rupee target with the Fairy Bow.',
    },
    {
      id: 'biggoron-trade', title: 'Begin the adult trading quest', age: 'adult',
      reward: 'Biggoron’s Sword at the end of the trade chain',
      directions: 'Ask the Cucco Lady for the Pocket Egg. Hatch and return the Pocket Cucco after waking Talon. Trade Cojiro in the Lost Woods, then follow the chain through Kakariko, Gerudo Valley, Death Mountain, Zora’s Domain, and Lake Hylia. Some deliveries are timed, so plan the route before accepting them.',
    },
  ],
  graveyard: [
    {
      id: 'graveyard-fairy', title: 'Bottle a fairy', repeatable: true,
      reward: 'Bottled Fairy that revives Link',
      directions: 'Pull back the grave with flowers in front in the first row and drop into the opening. Bring an empty bottle.',
    },
    {
      id: 'sun-song', title: 'Learn the Sun’s Song', age: 'child', requires: ['zeldas-lullaby'], ownedReward: 'suns-song',
      reward: 'Sun’s Song to switch day and night and stun certain undead enemies',
      directions: 'Play Zelda’s Lullaby at the royal tomb. Enter and read the inscription past the enemies.',
    },
  ],
  'lon-lon-ranch': [
    {
      id: 'epona-song', title: 'Learn Epona’s Song', age: 'child', requires: ['ocarina'], ownedReward: 'eponas-song',
      reward: 'Epona’s Song',
      directions: 'Talk to Malon in the horse pen and show her your ocarina.',
    },
    {
      id: 'epona-races', title: 'Win Epona from Ingo', age: 'adult', requires: ['eponas-song'], ownedReward: 'epona',
      reward: 'Epona for faster travel and mounted activities',
      directions: 'Pay to ride, call Epona with her song and challenge Ingo. Win his races, then jump the ranch fence to leave with Epona.',
    },
  ],
  'zoras-river': [
    {
      id: 'bean-seller', title: 'Buy a Magic Bean', age: 'child', repeatable: true,
      reward: 'Magic Bean to plant at an Atlas soft-soil pin',
      directions: 'Talk to the bean seller near the river entrance. Each purchase raises the next price by 10 rupees.',
    },
  ],
  'zoras-domain': [
    {
      id: 'diving-game', title: 'Win the Zora diving game', age: 'child', ownedReward: 'silver-scale',
      reward: 'Silver Scale, which lets you dive deeper',
      directions: 'Talk to the Zora above the waterfall. Dive for the rupees within the time limit, then return for the prize.',
    },
    {
      id: 'zora-tunic', title: 'Thaw King Zora', age: 'adult', requires: ['blue-fire'], ownedReward: 'zora-tunic',
      reward: 'Zora Tunic for breathing underwater',
      directions: 'Bring a bottle of Blue Fire from the Ice Cavern. Melt the red ice around King Zora and speak to him.',
    },
  ],
  'ice-cavern': [
    {
      id: 'blue-fire', title: 'Bottle Blue Fire', age: 'adult', repeatable: true,
      reward: 'Blue Fire to melt red ice, including the ice around King Zora',
      directions: 'Equip an empty bottle and scoop up the blue flame. Save a bottle for Zora’s Domain.',
    },
  ],
  'lake-hylia': [
    {
      id: 'golden-scale', title: 'Catch the adult fishing prize', age: 'adult', ownedReward: 'golden-scale',
      reward: 'Golden Scale for deeper dives',
      directions: 'Enter the fishing pond and catch a prize-size fish as Adult Link. Have the owner weigh your catch.',
    },
    {
      id: 'scarecrow-song', title: 'Teach Bonooru your Scarecrow’s Song', requires: ['ocarina'], ownedReward: 'scarecrows-song',
      reward: 'A song that summons a Hookshot target at certain spots',
      directions: 'Play a custom eight-note tune to Bonooru on the shore as Child Link. Return as Adult Link and repeat it.',
    },
    {
      id: 'fire-arrows', title: 'Shoot the rising sun', age: 'adult', requires: ['bow'],
      reward: 'Fire Arrows',
      directions: 'After clearing the Water Temple, stand on the stone platform overlooking the lake and fire an arrow into the rising sun. Swim to the island where the reward lands.',
    },
  ],
  'gerudos-fortress': [
    {
      id: 'horseback-quiver', title: 'Earn the horseback archery quiver', age: 'adult', time: 'day', requires: ['gerudo-card', 'epona', 'bow'],
      reward: 'Quiver upgrade (+10 arrows, up to 50)',
      directions: 'Ride Epona into the archery range during the day, speak with the attendant, and aim for the upper score tier. The Piece of Heart for the earlier score has its own Atlas pin.',
    },
  ],
  'gerudo-training-ground': [
    {
      id: 'ice-arrows', title: 'Clear the Gerudo Training Ground', age: 'adult', requires: ['gerudo-card', 'bow', 'longshot', 'lens-of-truth', 'megaton-hammer'],
      reward: 'Ice Arrows',
      directions: 'Pay for entry at the fortress, clear the challenge rooms for small keys, and use them to reach the chest at the center of the locked maze.',
    },
  ],
}
