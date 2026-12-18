package com.ggym.content;

import java.util.List;

import com.ggym.dto.ProgramDtos.Block;
import com.ggym.dto.ProgramDtos.Program;
import com.ggym.dto.ProgramDtos.Stat;

/**
 * The free guides. Kept in code for now; move to database tables when the
 * admin panel needs to edit them.
 */
public final class ProgramCatalog {

    private ProgramCatalog() {}

    public static final List<Program> PROGRAMS = List.of(
            new Program(
                    "bulk", "Bulking", "बल्किंग",
                    "Eat a little above maintenance, train heavy, and add muscle without piling on fat. "
                            + "Built around everyday Maharashtrian food.",
                    List.of(
                            new Stat("Calories", "Maintenance + 300 to 500 kcal"),
                            new Stat("Protein", "1.8 to 2.2 g per kg of body weight"),
                            new Stat("Weight gain", "0.25 to 0.5 kg a week"),
                            new Stat("Water", "3 to 4 litres a day")),
                    List.of(
                            new Block("Breakfast", "7:30 am, about 700 kcal", List.of(
                                    "Oats cooked in milk with a banana and a spoon of peanut butter",
                                    "3 whole eggs, or 150 g paneer bhurji")),
                            new Block("Mid-morning", "10:30 am", List.of(
                                    "Kanda poha with peanuts",
                                    "A glass of taak (buttermilk)",
                                    "A handful of almonds and 2 dates")),
                            new Block("Lunch", "1:30 pm, about 900 kcal", List.of(
                                    "2 to 3 chapatis, or 1.5 cups of rice",
                                    "Dal, plus 150 g chicken curry or a bowl of rajma",
                                    "A sabzi of your choice, salad and a bowl of curd")),
                            new Block("Before training", "5:00 pm", List.of(
                                    "A banana with black coffee",
                                    "Or a bowl of matki usal")),
                            new Block("After training", "7:00 pm", List.of(
                                    "A scoop of whey in milk, or 250 ml milk with 2 boiled eggs",
                                    "A boiled sweet potato or a cup of rice")),
                            new Block("Dinner", "9:00 pm, about 700 kcal", List.of(
                                    "2 jowar or bajra bhakris",
                                    "150 g fish, chicken or paneer",
                                    "Pithla or dal, with a vegetable"))),
                    List.of(
                            "Weigh yourself weekly at the same time. If the scale hasn't moved in two weeks, add 200 kcal.",
                            "Most of your gains come from progressive overload, not extra food. Log your lifts.",
                            "Sleep 7 to 9 hours. Muscle is built while you recover.")),
            new Program(
                    "cut", "Cutting", "कटिंग",
                    "Eat below maintenance while keeping protein high, so the weight you lose is fat and not muscle.",
                    List.of(
                            new Stat("Calories", "Maintenance − 300 to 500 kcal"),
                            new Stat("Protein", "2.0 to 2.4 g per kg of body weight"),
                            new Stat("Weight loss", "0.5 to 0.75 kg a week"),
                            new Stat("Daily steps", "8,000 to 10,000")),
                    List.of(
                            new Block("Breakfast", "7:30 am, about 400 kcal", List.of(
                                    "2 moong dal chillas with mint chutney",
                                    "4 egg whites, or 100 g low-fat paneer")),
                            new Block("Mid-morning", "10:30 am", List.of(
                                    "A guava or an apple",
                                    "A glass of taak (buttermilk)")),
                            new Block("Lunch", "1:30 pm, about 550 kcal", List.of(
                                    "1 jowar bhakri, or ¾ cup of rice",
                                    "Dal, plus 150 g grilled chicken or tofu",
                                    "A large bowl of salad and a vegetable")),
                            new Block("Evening", "5:00 pm", List.of(
                                    "A handful of roasted chana",
                                    "Green tea or black coffee")),
                            new Block("After training", "7:00 pm", List.of(
                                    "A scoop of whey in water, or 5 egg whites")),
                            new Block("Dinner", "8:30 pm, about 450 kcal", List.of(
                                    "Grilled fish or paneer tikka, 150 g",
                                    "Sautéed vegetables and a bowl of clear soup"))),
                    List.of(
                            "Keep lifting heavy. It tells your body to hold on to muscle while you're in a deficit.",
                            "Fill half your plate with vegetables first. They keep you full for very few calories.",
                            "Expect the scale to bounce day to day. Judge progress by the weekly average.")),
            new Program(
                    "cardio", "Cardio", "कार्डिओ",
                    "Build the lungs and legs of a hill-fort climber. Mix easy steady work with a few hard intervals each week.",
                    List.of(
                            new Stat("How often", "4 to 5 days a week"),
                            new Stat("Session length", "20 to 45 minutes"),
                            new Stat("Easy pace", "60 to 70% of max heart rate"),
                            new Stat("Rest", "1 to 2 easy days a week")),
                    List.of(
                            new Block("Fort steps", "20 minutes, hard", List.of(
                                    "Warm up with 5 minutes of brisk walking",
                                    "Climb stairs fast for 60 seconds, walk back down slowly",
                                    "Repeat 8 rounds, then cool down for 3 minutes")),
                            new Block("Incline walk", "40 minutes, easy", List.of(
                                    "Treadmill at 8 to 12% incline, 5 to 5.5 km/h",
                                    "You should be able to talk in full sentences",
                                    "Best on the days after leg training")),
                            new Block("Bike sprints", "15 minutes, very hard", List.of(
                                    "20 seconds all-out, 40 seconds easy pedalling",
                                    "10 rounds, with 3 minutes easy before and after")),
                            new Block("Rope circuit", "15 minutes, moderate", List.of(
                                    "Skip for 45 seconds, rest for 15 seconds",
                                    "Alternate regular, high-knee and double-under rounds")),
                            new Block("Weekend trek", "2 to 4 hours, easy", List.of(
                                    "Climb Sinhagad, Rajgad or any hill near you",
                                    "Carry 2 litres of water and start early")))
                    ,
                    List.of(
                            "Do hard intervals at most twice a week. Everything else should feel easy.",
                            "Do cardio after weights or on separate days, so it doesn't sap your lifting.",
                            "If your knees complain, swap stairs and running for the bike or rowing machine.")));
}
