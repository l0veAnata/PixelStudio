package pixel;

import mindustry.mod.Mod;
import mindustry.type.*;
import mindustry.world.*;
import mindustry.world.blocks.defense.Wall;
import mindustry.content.*;
import mindustry.gen.*;
import arc.func.Prov;
import static mindustry.type.ItemStack.with;

public class Main extends Mod {
    @Override
    public void loadContent() {
        new Wall("jade-wall") {{
            localizedName = "青玉墙";
            health = 560;
            size = 1;
            requirements(Category.defense, with(Items.copper, 8));
            alwaysUnlocked = true;
        }};

        new UnitType("cloud") {{
            localizedName = "云雀";
            constructor = new Prov<Unit>() {
                public Unit get() { return UnitEntity.create(); }
            };
            flying = true;
            speed = 2.4f;
            health = 160;
            hitSize = 9f;
            alwaysUnlocked = true;
        }};
    }
}
