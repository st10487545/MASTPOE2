import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ImageBackground,
  Modal,
  ToastAndroid,
  useColorScheme,
} from "react-native";

import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

const Tab = createBottomTabNavigator();

/* ========= TYPES ========= */
type Course = "Starter" | "Main Course" | "Dessert" | "Beverage";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  course: Course;
  image: any;
}

/* ========= LOCAL IMAGES ========= */
const IMG = {
  bruschetta: require("./assets/food/bruschetta.jpg"),
  carbonara: require("./assets/food/carbonara.jpg"),
  lasagna: require("./assets/food/lasagna.jpg"),
  tiramisu: require("./assets/food/tiramisu.jpg"),
  pannaCotta: require("./assets/food/pannacotta.jpg"),
  espresso: require("./assets/food/espresso.jpg"),
  cappuccino: require("./assets/food/cappuccino.jpg"),
  wine: require("./assets/food/wine.jpg"),
  fallback: require("./assets/food/fallback.jpg"),
};

/* ========= COURSE OPTIONS ========= */
const COURSES = [
  { label: "Starter", value: "Starter" },
  { label: "Main Course", value: "Main Course" },
  { label: "Dessert", value: "Dessert" },
  { label: "Beverage", value: "Beverage" },
];

/* ========= INITIAL MENU ========= */
const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: "1",
    name: "Bruschetta",
    description: "Toasted bread with fresh tomatoes.",
    price: 8.5,
    course: "Starter",
    image: IMG.bruschetta,
  },
  {
    id: "2",
    name: "Spaghetti Carbonara",
    description: "Roman pasta with pancetta and pecorino.",
    price: 16.5,
    course: "Main Course",
    image: IMG.carbonara,
  },
  {
    id: "3",
    name: "Lasagna",
    description: "Cheesy layered pasta with beef ragu.",
    price: 18.0,
    course: "Main Course",
    image: IMG.lasagna,
  },
  {
    id: "4",
    name: "Tiramisu",
    description: "Coffee-soaked dessert with mascarpone.",
    price: 7.5,
    course: "Dessert",
    image: IMG.tiramisu,
  },
  {
    id: "5",
    name: "Panna Cotta",
    description: "Silky vanilla cream with berry coulis.",
    price: 6.0,
    course: "Dessert",
    image: IMG.pannaCotta,
  },
  {
    id: "6",
    name: "Espresso",
    description: "Strong Italian coffee shot.",
    price: 3.0,
    course: "Beverage",
    image: IMG.espresso,
  },
  {
    id: "7",
    name: "Cappuccino",
    description: "Espresso with steamed milk.",
    price: 4.5,
    course: "Beverage",
    image: IMG.cappuccino,
  },
  {
    id: "8",
    name: "House Red Wine",
    description: "Smooth Italian red wine.",
    price: 9.0,
    course: "Beverage",
    image: IMG.wine,
  },
];

/* ========= UI COMPONENTS ========= */

const MenuItemCard = ({ item, onPress }: any) => (
  <TouchableOpacity onPress={() => onPress(item)} activeOpacity={0.85}>
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <Image source={item.image} style={styles.cardThumb} resizeMode="cover" />

        <View style={styles.cardContent}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.cardPrice}>€{item.price.toFixed(2)}</Text>
          </View>

          <Text style={styles.cardDesc} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.course}</Text>
          </View>
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

const PillPicker = ({ selectedValue, onValueChange, options }: any) => (
  <View style={styles.pickerWrap}>
    {options.map((opt: any) => {
      const active = selectedValue === opt.value;
      return (
        <TouchableOpacity
          key={opt.value}
          style={[styles.pill, active && styles.pillActive]}
          onPress={() => onValueChange(opt.value)}
        >
          <Text style={[styles.pillText, active && styles.pillTextActive]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

/* ========= HOME SCREEN ========= */
const HomeScreen = ({
  menuItems,
  filteredItems,
  filterActive,
  clearFilter,
  setSelectedItem,
}: any) => {
  const list = filterActive ? filteredItems : menuItems;

  const avg =
    menuItems.length > 0
      ? (
          menuItems.reduce((s: number, i: MenuItem) => s + i.price, 0) /
          menuItems.length
        ).toFixed(2)
      : "0";

  return (
    <ImageBackground
      source={require("./assets/splash.png")}
      style={{ flex: 1 }}
      imageStyle={{ opacity: 0.3 }}
    >
      <View style={styles.container}>
        {/* ===== FIXED VERSION ===== */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{menuItems.length}</Text>
            <Text style={styles.statLabel}>Total Dishes</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>€{avg}</Text>
            <Text style={styles.statLabel}>Average Price</Text>
          </View>
        </View>

        {filterActive && (
          <TouchableOpacity style={styles.clearFilterBox} onPress={clearFilter}>
            <Text style={styles.clearFilterText}>Filter Applied — Tap to Clear</Text>
          </TouchableOpacity>
        )}

        <FlatList
          data={list}
          keyExtractor={(i: MenuItem) => i.id}
          renderItem={({ item }) => (
            <MenuItemCard item={item} onPress={setSelectedItem} />
          )}
        />
      </View>
    </ImageBackground>
  );
};

/* ========= ADD SCREEN ========= */
const AddScreen = ({ addItem, showModal }: any) => {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [course, setCourse] = useState<Course>("Starter");

  const save = () => {
    if (!name || !desc || !price) {
      showModal("Error", "Please fill in all fields.");
      return;
    }

    const p = parseFloat(price.replace(",", "."));
    if (isNaN(p) || p <= 0) {
      showModal("Error", "Enter a valid positive price.");
      return;
    }

    addItem({
      name,
      description: desc,
      price: p,
      course,
      image: IMG.fallback,
    });

    setName("");
    setDesc("");
    setPrice("");
    setCourse("Starter");

    ToastAndroid.show("Dish added!", ToastAndroid.SHORT);
  };

  return (
    <ImageBackground
      source={require("./assets/splash.png")}
      style={{ flex: 1 }}
      imageStyle={{ opacity: 0.3 }}
    >
      <View style={styles.container}>
        <TextInput
          style={styles.input}
          placeholder="Dish Name"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={[styles.input, { height: 80 }]}
          placeholder="Description"
          value={desc}
          onChangeText={setDesc}
          multiline
        />

        <Text style={styles.label}>Course</Text>
        <PillPicker
          selectedValue={course}
          onValueChange={(v: string) => setCourse(v as Course)}
          options={COURSES}
        />

        <TextInput
          style={styles.input}
          placeholder="Price (€)"
          keyboardType="decimal-pad"
          value={price}
          onChangeText={setPrice}
        />

        <TouchableOpacity style={styles.addButton} onPress={save}>
          <Text style={styles.addButtonText}>Save Dish</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

/* ========= FILTER SCREEN ========= */
const FilterScreen = ({ menuItems, applyFilter }: any) => {
  const [selected, setSelected] = useState("All");
  const [search, setSearch] = useState("");

  const options = [
    { label: "All Courses", value: "All" },
    ...COURSES.map((c) => ({ label: c.label, value: c.value })),
  ];

  const apply = () => {
    let filtered = [...menuItems];

    if (selected !== "All") {
      filtered = filtered.filter((i) => i.course === selected);
    }

    if (search.trim() !== "") {
      filtered = filtered.filter((i) =>
        i.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    const isFiltered = selected !== "All" || search.trim() !== "";

    applyFilter(filtered, isFiltered);
    ToastAndroid.show("Filter applied!", ToastAndroid.SHORT);
  };

  return (
    <ImageBackground
      source={require("./assets/splash.png")}
      style={{ flex: 1 }}
      imageStyle={{ opacity: 0.3 }}
    >
      <View style={styles.container}>
        <Text style={styles.label}>Course</Text>

        <PillPicker
          selectedValue={selected}
          onValueChange={setSelected}
          options={options}
        />

        <TextInput
          style={styles.input}
          placeholder="Search by dish name..."
          value={search}
          onChangeText={setSearch}
        />

        <TouchableOpacity style={styles.addButton} onPress={apply}>
          <Text style={styles.addButtonText}>Apply Filter</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

/* ========= SETTINGS SCREEN ========= */
const SettingsScreen = ({ darkMode, toggleTheme }: any) => (
  <View style={[styles.container, { justifyContent: "center" }]}>
    <TouchableOpacity onPress={toggleTheme} style={{ alignSelf: "center" }}>
      <Text
        style={{
          fontSize: 18,
          paddingVertical: 12,
          paddingHorizontal: 20,
          borderRadius: 25,
          backgroundColor: darkMode ? "#444" : "#DDD",
          color: darkMode ? "#FFF" : "#000",
        }}
      >
        {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
      </Text>
    </TouchableOpacity>

    <Text style={{ textAlign: "center", marginTop: 25, color: "#777" }}>
      Bella Cucina • v1.0
    </Text>
  </View>
);

/* ========= MAIN APP ========= */
export default function App() {
  const system = useColorScheme();
  const [darkMode, setDarkMode] = useState(system === "dark");

  const [menuItems, setMenuItems] = useState(INITIAL_MENU_ITEMS);
  const [filteredItems, setFilteredItems] = useState(INITIAL_MENU_ITEMS);
  const [filterActive, setFilterActive] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const [modal, setModal] = useState({
    visible: false,
    title: "",
    message: "",
  });

  const addItem = (data: Omit<MenuItem, "id">) => {
    const item = { id: Date.now().toString(), ...data };
    setMenuItems([item, ...menuItems]);
    if (filterActive) setFilteredItems([item, ...filteredItems]);
  };

  const applyFilter = (items: MenuItem[], active: boolean) => {
    setFilteredItems(items);
    setFilterActive(active);
  };

  const clearFilter = () => {
    setFilteredItems(menuItems);
    setFilterActive(false);
  };

  const showModal = (title: string, message: string) =>
    setModal({ visible: true, title, message });
  const closeModal = () => setModal({ visible: false, title: "", message: "" });

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerTitle:
            route.name === "Home"
              ? "Home"
              : route.name === "Add"
              ? "Add Dish"
              : route.name === "Filter"
              ? "Filter Menu"
              : "Settings",
          headerTitleStyle: {
            fontWeight: "800",
            color: "#8B0000",
          },
          tabBarActiveTintColor: "#B71C1C",
          tabBarInactiveTintColor: "#777",
          headerStyle: { backgroundColor: darkMode ? "#333" : "#FFF" },
          tabBarIcon: ({ color, size }) => {
            const icons: any = {
              Home: "home",
              Add: "add-circle",
              Filter: "filter",
              Settings: "settings",
            };
            return <Ionicons name={icons[route.name]} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home">
          {() => (
            <>
              <HomeScreen
                menuItems={menuItems}
                filteredItems={filteredItems}
                filterActive={filterActive}
                clearFilter={clearFilter}
                setSelectedItem={setSelectedItem}
              />

              {selectedItem && (
                <Modal transparent animationType="fade" visible>
                  <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                      <Image
                        source={selectedItem.image}
                        style={styles.modalImage}
                        resizeMode="cover"
                      />

                      <Text style={styles.modalTitle}>{selectedItem.name}</Text>
                      <Text style={styles.modalText}>
                        {selectedItem.description}
                      </Text>
                      <Text
                        style={{
                          fontWeight: "700",
                          color: "#388E3C",
                          marginTop: 10,
                        }}
                      >
                        €{selectedItem.price.toFixed(2)} • {selectedItem.course}
                      </Text>

                      <TouchableOpacity
                        onPress={() => setSelectedItem(null)}
                        style={styles.modalButton}
                      >
                        <Text style={styles.modalButtonText}>Close</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              )}
            </>
          )}
        </Tab.Screen>

        <Tab.Screen name="Add">
          {() => <AddScreen addItem={addItem} showModal={showModal} />}
        </Tab.Screen>

        <Tab.Screen name="Filter">
          {() => <FilterScreen menuItems={menuItems} applyFilter={applyFilter} />}
        </Tab.Screen>

        <Tab.Screen name="Settings">
          {() => (
            <SettingsScreen
              darkMode={darkMode}
              toggleTheme={() => setDarkMode(!darkMode)}
            />
          )}
        </Tab.Screen>
      </Tab.Navigator>

      {modal.visible && (
        <Modal transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>{modal.title}</Text>
              <Text style={styles.modalText}>{modal.message}</Text>

              <TouchableOpacity onPress={closeModal} style={styles.modalButton}>
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </NavigationContainer>
  );
}

/* ========= STYLES ========= */

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },

  statsRow: { flexDirection: "row", gap: 12, marginBottom: 10 },

  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { color: "#777", fontSize: 12 },

  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 10,
    borderRadius: 14,
    marginBottom: 10,
  },

  cardRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  cardThumb: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },

  cardContent: {
    flex: 1,
    marginLeft: 12,
  },

  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },

  cardTitle: { fontSize: 16, fontWeight: "700", color: "#333", flex: 1 },
  cardPrice: { fontSize: 14, fontWeight: "700", color: "#388E3C", marginLeft: 8 },
  cardDesc: { color: "#555", marginBottom: 4 },

  badge: {
    backgroundColor: "#FFE79A",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
  },

  badgeText: { fontWeight: "700", color: "#795548", fontSize: 11 },

  input: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    marginVertical: 6,
  },

  label: { fontWeight: "700", marginTop: 10 },

  pickerWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: 6,
  },

  pill: {
    backgroundColor: "#EEE",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },

  pillActive: { backgroundColor: "#B71C1C" },
  pillText: { color: "#333" },
  pillTextActive: { color: "white" },

  addButton: {
    backgroundColor: "#B71C1C",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  addButtonText: { color: "white", fontSize: 16, fontWeight: "700" },

  clearFilterBox: {
    backgroundColor: "#FAD4D4",
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },

  clearFilterText: {
    textAlign: "center",
    color: "#B71C1C",
    fontWeight: "700",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  modalBox: {
    width: "85%",
    backgroundColor: "white",
    padding: 18,
    borderRadius: 14,
    alignItems: "center",
  },

  modalImage: {
    width: 140,
    height: 140,
    borderRadius: 16,
    marginBottom: 12,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#B71C1C",
    marginBottom: 8,
  },

  modalText: {
    textAlign: "center",
    color: "#555",
    marginBottom: 8,
  },

  modalButton: {
    backgroundColor: "#B71C1C",
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 8,
    marginTop: 10,
  },

  modalButtonText: { color: "white", fontWeight: "700" },
});
