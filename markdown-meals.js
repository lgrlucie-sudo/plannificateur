globalThis.MARKDOWN_MENU_RECIPES = (() => {
    const allMonths = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const winter = ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'];
    const recipe = (title, slots, ingredients, nutrition, months = allMonths, options = {}) => {
        const personal = slots.some(slot => ['petitDejeuner', 'gouter'].includes(slot));
        const baseServings = options.baseServings || (personal ? 1 : 4);
        return {
            title,
            slots,
            ingredients,
            nutrition,
            months,
            steps: options.steps || [],
            audience: options.audience,
            baseServings,
            servings: baseServings,
            prepTime: options.prepTime || '',
            source: 'markdown'
        };
    };

    return [
        recipe('Poulet rôti au citron-thym, pommes de terre et haricots verts', ['dejeuner'], ['1 poulet entier (~1,5 kg)', '800 g de pommes de terre', '500 g de haricots verts', '1 citron', 'thym'], { calories: 600, protein: 45, carbs: 55, fat: 18, fiber: 7 }, winter),
        recipe('Filet de colin, riz et carottes râpées', ['dejeuner'], ['4 filets de colin', '300 g de riz', '500 g de carottes', '250 g de tomates cerises'], { calories: 500, protein: 40, carbs: 65, fat: 12, fiber: 6 }),
        recipe('Sauté de dinde aux champignons et poivrons', ['dejeuner'], ['500 g de dinde', '250 g de champignons', '2 poivrons', '300 g d’épinards', '600 g de pommes de terre'], { calories: 550, protein: 45, carbs: 45, fat: 18, fiber: 7 }, winter),
        recipe('Steak haché 5 %, pâtes et tomates provençales', ['dejeuner'], ['400 g de bœuf haché 5 %', '300 g de pâtes', '400 g de tomates', '1 oignon', 'ail'], { calories: 650, protein: 40, carbs: 70, fat: 22, fiber: 6 }),
        recipe('Filet de dinde à l’orange, purée et endives', ['dejeuner'], ['500 g de dinde', '800 g de pommes de terre', '2 endives', '1 orange', 'huile d’olive'], { calories: 600, protein: 45, carbs: 55, fat: 20, fiber: 7 }, winter),
        recipe('Filet de porc à la moutarde, semoule et haricots verts', ['dejeuner'], ['500 g de porc', '300 g de semoule', '500 g de haricots verts', 'moutarde'], { calories: 650, protein: 40, carbs: 65, fat: 25, fiber: 7 }, winter),
        recipe('Escalope de veau aux champignons, pommes de terre et carottes', ['dejeuner'], ['400 g de veau', '250 g de champignons', '600 g de pommes de terre', '400 g de carottes', '100 ml de crème légère'], { calories: 600, protein: 40, carbs: 55, fat: 22, fiber: 6 }, winter),
        recipe('Hachis parmentier léger au bœuf', ['dejeuner'], ['400 g de bœuf haché 5 %', '800 g de pommes de terre', '100 ml de lait', 'huile d’olive', 'salade verte'], { calories: 600, protein: 35, carbs: 60, fat: 22, fiber: 7 }),
        recipe('Cordons bleus, pommes de terre et tomates cerises', ['dejeuner'], ['4 cordons bleus', '800 g de pommes de terre', '250 g de tomates cerises'], { calories: 650, protein: 35, carbs: 65, fat: 25, fiber: 5 }),
        recipe('Gratin de pâtes au jambon', ['dejeuner'], ['300 g de pâtes', '4 tranches de jambon', '100 ml de lait', '50 g de parmesan', '250 g de tomates cerises'], { calories: 650, protein: 30, carbs: 75, fat: 25, fiber: 5 }),
        recipe('Salade composée de semoule, pois chiches, feta et légumes', ['dejeuner'], ['300 g de semoule', '200 g de pois chiches', '100 g de feta', '2 betteraves', '200 g de carottes', '200 g de tomates cerises', '100 g de maïs', 'olives noires', 'huile d’olive', 'vinaigre balsamique'], { calories: 450, protein: 25, carbs: 50, fat: 15, fiber: 8 }),
        recipe('Filet mignon de porc laqué miel-moutarde, pommes de terre et haricots verts', ['dejeuner'], ['500 g de filet mignon de porc', '800 g de pommes de terre', '500 g de haricots verts', 'miel', 'moutarde'], { calories: 650, protein: 40, carbs: 60, fat: 25, fiber: 7 }),
        recipe('Rôti de dinde, semoule et haricots verts', ['dejeuner'], ['600 g de dinde', '300 g de semoule', '500 g de haricots verts'], { calories: 600, protein: 45, carbs: 55, fat: 18, fiber: 7 }),

        recipe('Velouté de potimarron, toasts au chèvre et salade', ['diner'], ['1 potimarron (~1 kg)', '4 tranches de pain complet', '120 g de chèvre', 'gruyère', 'roquette'], { calories: 450, protein: 20, carbs: 45, fat: 20, fiber: 8 }, winter),
        recipe('Pâtes complètes sauce tomate, parmesan et mozzarella', ['diner'], ['300 g de pâtes complètes', '400 g de passata', '50 g de parmesan', '80 g de mozzarella', 'salade de tomates'], { calories: 550, protein: 25, carbs: 80, fat: 18, fiber: 8 }),
        recipe('Courge butternut rôtie, pois chiches et salade', ['diner'], ['600 g de courge', '300 g de pois chiches', '1 œuf', 'huile d’olive', 'salade verte'], { calories: 500, protein: 20, carbs: 60, fat: 18, fiber: 10 }, winter),
        recipe('Gratin de pommes de terre et poireaux', ['diner'], ['800 g de pommes de terre', '2 poireaux', '100 ml de lait', '50 g de gruyère', 'fromage blanc'], { calories: 500, protein: 18, carbs: 60, fat: 20, fiber: 7 }, winter),
        recipe('Soupe de champignons et pommes de terre, œuf poché', ['diner'], ['250 g de champignons', '500 g de pommes de terre', '4 œufs', 'pain complet'], { calories: 450, protein: 20, carbs: 50, fat: 18, fiber: 7 }, winter),
        recipe('Wok de nouilles complètes, légumes et edamame', ['diner'], ['250 g de nouilles complètes', '200 g d’edamame', '1 poivron', 'chou', 'carotte', 'sauce soja allégée'], { calories: 550, protein: 25, carbs: 70, fat: 18, fiber: 10 }),
        recipe('Quiche aux épinards et fromage blanc', ['diner'], ['1 pâte brisée', '300 g d’épinards', '250 g de fromage blanc', '3 œufs', 'salade', 'clémentine'], { calories: 450, protein: 20, carbs: 40, fat: 22, fiber: 6 }, winter),
        recipe('Pâtes sauce bolognaise végé, lentilles-courgette-carotte', ['diner'], ['300 g de pâtes complètes', '500 g de passata', '150 g de lentilles vertes sèches', '1 courgette', '2 carottes', 'parmesan'], { calories: 550, protein: 25, carbs: 75, fat: 18, fiber: 12 }),
        recipe('Nouilles sautées aux légumes et fromage', ['diner'], ['250 g de nouilles', 'légumes surgelés', '50 g de fromage râpé', '2 œufs'], { calories: 500, protein: 20, carbs: 65, fat: 18, fiber: 8 }),
        recipe('Omelette aux champignons et pain complet', ['diner'], ['6 œufs', '250 g de champignons', '4 tranches de pain complet', 'salade verte'], { calories: 450, protein: 25, carbs: 35, fat: 25, fiber: 5 }),
        recipe('Chili végétarien aux haricots rouges et riz complet', ['diner'], ['400 g de haricots rouges cuits', '300 g de riz complet', '1 courgette', '1 carotte', 'paprika', 'cumin'], { calories: 550, protein: 22, carbs: 75, fat: 15, fiber: 15 }),
        recipe('Risotto parmesan-courge', ['diner'], ['300 g de riz arborio', '400 g de courge', '50 g de parmesan', 'pain complet', 'salade verte'], { calories: 550, protein: 20, carbs: 70, fat: 20, fiber: 8 }, winter),
        recipe('Omelette aux fines herbes et tomates', ['diner'], ['7 œufs', '3 tomates', 'ciboulette ou persil', '1,5 c. à soupe d’huile d’olive', 'pain complet'], { calories: 380, protein: 22, carbs: 30, fat: 20, fiber: 4 }, allMonths, { baseServings: 3, steps: ['Fouetter les œufs avec les herbes et le poivre.', 'Faire revenir les tomates dans l’huile d’olive.', 'Cuire l’omelette sans trop la remuer et la plier en deux.'] }),

        recipe('Porridge skyr, lait d’amande et poire râpée', ['petitDejeuner'], ['80 g de flocons d’avoine', '150 g de skyr', '200 ml de lait d’amande', '1 poire'], { calories: 300, protein: 21, carbs: 45, fat: 8, fiber: 6 }),
        recipe('Lait, muesli deux chocolats et jus d’orange', ['petitDejeuner'], ['250 ml de lait', '40 g de muesli deux chocolats', '200 ml de jus d’orange pressé'], { calories: 350, protein: 10, carbs: 60, fat: 8, fiber: 4 }),
        recipe('Chocapic et lait', ['petitDejeuner'], ['40 g de Chocapic', '250 ml de lait'], { calories: 300, protein: 10, carbs: 50, fat: 6, fiber: 3 }),
        recipe('Yaourt, pain et margarine', ['petitDejeuner'], ['1 yaourt nature', '2 tranches de pain', '10 g de margarine', '150 ml de jus d’orange'], { calories: 300, protein: 10, carbs: 45, fat: 10, fiber: 3 }),
        recipe('Skyr et fruit de saison', ['gouter'], ['200 g de skyr', '1 fruit de saison'], { calories: 180, protein: 20, carbs: 25, fat: 3, fiber: 4 }),
        recipe('Amandes non salées et fruit', ['gouter'], ['10 amandes non salées', '1 fruit'], { calories: 180, protein: 6, carbs: 20, fat: 12, fiber: 4 }, allMonths, { audience: ['adulte'] }),
        recipe('Pain-confiture', ['gouter'], ['2 tranches de pain', '20 g de confiture'], { calories: 200, protein: 4, carbs: 35, fat: 6, fiber: 2 }),
        recipe('Yaourt et compote', ['gouter'], ['1 yaourt nature', '100 g de compote de fruits'], { calories: 180, protein: 8, carbs: 30, fat: 4, fiber: 4 }),
        recipe('Lait et deux biscuits', ['gouter'], ['200 ml de lait', '2 biscuits'], { calories: 220, protein: 7, carbs: 30, fat: 8, fiber: 2 }),
        recipe('Petits suisses et amandes', ['gouter'], ['2 petits suisses', '10 amandes non salées'], { calories: 180, protein: 12, carbs: 15, fat: 10, fiber: 3 }, allMonths, { audience: ['adulte'] }),
        recipe('Yaourt grec et compote de poire lissée', ['gouter'], ['150 g de yaourt grec', '1 c. à soupe de compote de poire lissée'], { calories: 180, protein: 10, carbs: 30, fat: 4, fiber: 4 })
    ];
})();
