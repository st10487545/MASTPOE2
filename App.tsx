import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  FlatList,
  Image,
  ImageBackground,
  ToastAndroid,
  useColorScheme,
  Animated,
  Easing,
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
  image?: string;
}
interface PickerOption {
  label: string;
  value: string;
}

/* ========= DATA ========= */
const COURSES: PickerOption[] = [
  { label: "Starter", value: "Starter" },
  { label: "Main Course", value: "Main Course" },
  { label: "Dessert", value: "Dessert" },
  { label: "Beverage", value: "Beverage" },
];

// High-quality food photos (Unsplash, royalty-free)
const IMG = {
  bruschetta: "https://source.unsplash.com/featured/?bruschetta,italianfood",
  carbonara: "https://source.unsplash.com/featured/?carbonara,pasta",
  lasagna: "https://source.unsplash.com/featured/?lasagna,italian",
  tiramisu: "https://source.unsplash.com/featured/?tiramisu,dessert",
  pannaCotta: "https://source.unsplash.com/featured/?pannacotta,dessert",
  espresso: "https://source.unsplash.com/featured/?espresso,coffee",
  cappuccino: "https://source.unsplash.com/featured/?cappuccino,coffee",
  wine: "https://source.unsplash.com/featured/?redwine,drink",
  fallback: "https://source.unsplash.com/featured/?italianfood",
};


const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: "1",
    name: "Bruschetta",
    description: "Grilled sourdough with tomato, basil & EVOO.",
    price: 8.5,
    course: "Starter",
    image: IMG.bruschetta,
  },
  {
    id: "2",
    name: "Spaghetti Carbonara",
    description: "Roman classic with guanciale, egg, pecorino.",
    price: 16.5,
    course: "Main Course",
    image: IMG.carbonara,
  },
  {
    id: "3",
    name: "Tiramisu",
    description: "Espresso-soaked ladyfingers, mascarpone cream.",
    price: 7.5,
    course: "Dessert",
    image: IMG.tiramisu,
  },
  {
    id: "4",
    name: "Espresso",
    description: "Rich Italian single shot.",
    price: 3.0,
    course: "Beverage",
    image: IMG.espresso,
  },
];

/* ========= REUSABLE COMPONENTS ========= */
const MessageModal = ({
  visible,
  title,
  message,
  onClose,
}: {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}) => (
  <Modal transparent visible={visible} animationType="fade">
    <View style={styles.modalOverlay}>
      <View style={styles.modalBox}>
        <Text style={styles.modalTitle}>{title}</Text>
        <Text style={styles.modalText}>{message}</Text>
        <TouchableOpacity onPress={onClose} style={styles.modalButton}>
          <Text style={styles.modalButtonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const MenuItemCard = ({
  item,
  onPress,
}: {
  item: MenuItem;
  onPress: (m: MenuItem) => void;
}) => (
  <TouchableOpacity onPress={() => onPress(item)} activeOpacity={0.9}>
    <View style={styles.card}>
      <Image
        source={{ uri: item.image || IMG.fallback }}
        style={{ width: "100%", height: 160, borderRadius: 12, marginBottom: 10 }}
      />
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardPrice}>€{item.price.toFixed(2)}</Text>
      </View>
      <Text style={styles.cardDescription} numberOfLines={2}>
        {item.description}
      </Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{item.course}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const PillPicker = ({
  selectedValue,
  onValueChange,
  options,
}: {
  selectedValue: string;
  onValueChange: (v: string) => void;
  options: PickerOption[];
}) => (
  <View style={styles.pickerWrap}>
    {options.map((opt) => {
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

/* ========= SCREENS ========= */

// HOME
const HomeScreen = ({
  menuItems,
  filteredItems,
  filterActive,
  clearFilter,
  setSelectedItem,
}: {
  menuItems: MenuItem[];
  filteredItems: MenuItem[];
  filterActive: boolean;
  clearFilter: () => void;
  setSelectedItem: (m: MenuItem) => void;
}) => {
  const totalItems = menuItems.length;
  const avgPrice = totalItems
    ? (menuItems.reduce((sum, i) => sum + i.price, 0) / totalItems).toFixed(2)
    : "0.00";

  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1601924579745-0a90fca28b7b?auto=format&fit=crop&w=1600&q=80",
      }}
      style={{ flex: 1 }}
      imageStyle={{ opacity: 0.4 }}
    >
      <View
        style={{
          ...StyleSheet.absoluteFillObject,
          backgroundColor: "rgba(255,248,225,0.85)",
        }}
      />
      <ScrollView style={styles.container}>
        <Text style={styles.header}>Bella Cucina</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalItems}</Text>
            <Text style={styles.statLabel}>Total Items</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>€{avgPrice}</Text>
            <Text style={styles.statLabel}>Avg Price</Text>
          </View>
        </View>

        {filterActive && (
          <TouchableOpacity style={styles.clearFilterBox} onPress={clearFilter}>
            <Text style={styles.clearFilterText}>Filter Applied — Tap to Clear</Text>
          </TouchableOpacity>
        )}

        <FlatList
          data={filterActive ? filteredItems : menuItems}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <MenuItemCard item={item} onPress={setSelectedItem} />
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No items found.</Text>}
        />
      </ScrollView>
    </ImageBackground>
  );
};

// ADD (no image upload; uses a classy fallback image automatically)
const AddScreen = ({
  addItem,
  showModal,
}: {
  addItem: (d: Omit<MenuItem, "id">) => void;
  showModal: (t: string, m: string) => void;
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [course, setCourse] = useState<Course>("Starter");
  const [price, setPrice] = useState("");

  const handleSave = () => {
    if (!name || !description || !price) {
      showModal("Validation", "Please fill in all fields.");
      return;
    }
    const p = parseFloat(price.replace(",", "."));
    if (isNaN(p) || p <= 0) {
      showModal("Validation", "Enter a valid positive price.");
      return;
    }
    addItem({
      name,
      description,
      course,
      price: p,
      image: IMG.fallback, // auto thumbnail if no upload
    });
    ToastAndroid.show("Dish added!", ToastAndroid.SHORT);
    setName("");
    setDescription("");
    setPrice("");
    setCourse("Starter");
  };

  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1601924579745-0a90fca28b7b?auto=format&fit=crop&w=1600&q=80",
      }}
      style={{ flex: 1 }}
      imageStyle={{ opacity: 0.3 }}
    >
      <ScrollView style={styles.container}>
        <Text style={styles.header}>Add a Dish</Text>
        <TextInput
          style={styles.input}
          placeholder="Dish name"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={[styles.input, { height: 90 }]}
          placeholder="Description"
          multiline
          value={description}
          onChangeText={setDescription}
        />
        <Text style={styles.label}>Course</Text>
        <PillPicker
          selectedValue={course}
          onValueChange={(v) => setCourse(v as Course)}
          options={COURSES}
        />
        <TextInput
          style={styles.input}
          placeholder="Price (€)"
          keyboardType="decimal-pad"
          value={price}
          onChangeText={setPrice}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleSave}>
          <Text style={styles.addButtonText}>Save Dish</Text>
        </TouchableOpacity>
      </ScrollView>
    </ImageBackground>
  );
};

// FILTER
const FilterScreen = ({
  menuItems,
  applyFilter,
}: {
  menuItems: MenuItem[];
  applyFilter: (items: MenuItem[], isFiltered: boolean) => void;
}) => {
  const [selectedCourse, setSelectedCourse] = useState<string>("All Courses");
  const [search, setSearch] = useState("");

  const allCourses: PickerOption[] = [
    { label: "All Courses", value: "All Courses" },
    ...COURSES,
  ];

  const filtered = useMemo(() => {
    let list = [...menuItems];
    if (selectedCourse !== "All Courses")
      list = list.filter((i) => i.course === selectedCourse);
    if (search.trim())
      list = list.filter((i) =>
        i.name.toLowerCase().includes(search.toLowerCase())
      );
    return list;
  }, [menuItems, selectedCourse, search]);

  const apply = () => {
    const active =
      selectedCourse !== "All Courses" || search.trim().length > 0;
    applyFilter(filtered, active);
    ToastAndroid.show("Filter applied", ToastAndroid.SHORT);
  };

  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1601924579745-0a90fca28b7b?auto=format&fit=crop&w=1600&q=80",
      }}
      style={{ flex: 1 }}
      imageStyle={{ opacity: 0.3 }}
    >
      <ScrollView style={styles.container}>
        <Text style={styles.header}>Filter Menu</Text>
        <Text style={styles.label}>Course</Text>
        <PillPicker
          selectedValue={selectedCourse}
          onValueChange={setSelectedCourse}
          options={allCourses}
        />
        <TextInput
          style={styles.input}
          placeholder="Search by name"
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity style={styles.addButton} onPress={apply}>
          <Text style={styles.addButtonText}>Apply Filter</Text>
        </TouchableOpacity>
      </ScrollView>
    </ImageBackground>
  );
};

// SETTINGS (Dark/Light toggle + app info)
const SettingsScreen = ({
  darkMode,
  toggleTheme,
}: {
  darkMode: boolean;
  toggleTheme: () => void;
}) => (
  <View
    style={[
      styles.container,
      { justifyContent: "center", alignItems: "center" },
    ]}
  >
    <Text style={{ fontSize: 26, fontWeight: "800", marginBottom: 14 }}>
      Settings
    </Text>
    <TouchableOpacity
      onPress={toggleTheme}
      style={{
        backgroundColor: darkMode ? "#333" : "#EEE",
        borderRadius: 28,
        paddingVertical: 12,
        paddingHorizontal: 18,
      }}
    >
      <Text style={{ color: darkMode ? "#FFF" : "#000", fontSize: 18 }}>
        {darkMode ? "☀️ Switch to Light Mode" : "🌙 Switch to Dark Mode"}
      </Text>
    </TouchableOpacity>

    <View style={{ marginTop: 28, alignItems: "center" }}>
      <Text style={{ color: "#777" }}>Bella Cucina • v2.0</Text>
      <Text style={{ color: "#777" }}>Crafted for your POE submission</Text>
    </View>
  </View>
);

/* ========= MAIN APP ========= */
const App = () => {
  const systemScheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(systemScheme === "dark");
  const [loading, setLoading] = useState(true);
  const fadeAnim = useState(new Animated.Value(1))[0];

  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [filteredItems, setFilteredItems] =
    useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [filterActive, setFilterActive] = useState(false);
  const [modal, setModal] = useState({
    visible: false,
    title: "",
    message: "",
  });
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const toggleTheme = () => setDarkMode((d) => !d);

  const addItem = (data: Omit<MenuItem, "id">) => {
    const newItem: MenuItem = { id: Date.now().toString(), ...data };
    setMenuItems((prev) => [newItem, ...prev]);
    // keep filtered view consistent
    setFilteredItems((prev) => [newItem, ...prev]);
  };

  const applyFilter = (items: MenuItem[], isFiltered: boolean) => {
    setFilteredItems(items);
    setFilterActive(isFiltered);
  };

  const clearFilter = () => {
    setFilteredItems(menuItems);
    setFilterActive(false);
  };

  const showModal = (t: string, m: string) =>
    setModal({ visible: true, title: t, message: m });
  const closeModal = () =>
    setModal({ visible: false, title: "", message: "" });

  // Splash pulse → fade out
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.6,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();

    const timer = setTimeout(() => {
      loop.stop();
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 900,
        easing: Easing.ease,
        useNativeDriver: true,
      }).start(() => setLoading(false));
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <Animated.View
        style={{
          flex: 1,
          opacity: fadeAnim,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#FFF8E1",
        }}
      >
        <ImageBackground
          source={require("./assets/splash.png")}
          style={{
            width: "100%",
            height: "100%",
            alignItems: "center",
            justifyContent: "center",
          }}
          resizeMode="cover"
        >
          <Animated.Text
            style={{
              fontSize: 38,
              color: "#8B0000",
              fontWeight: "bold",
              transform: [{ scale: fadeAnim }],
            }}
          >
            Bella Cucina
          </Animated.Text>
        </ImageBackground>
      </Animated.View>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: "#B71C1C",
          tabBarInactiveTintColor: darkMode ? "#BBB" : "#555",
          tabBarStyle: {
            backgroundColor: darkMode ? "#222" : "#FFF",
            borderTopColor: darkMode ? "#333" : "#EEE",
          },
          tabBarIcon: ({ color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = "home";
            if (route.name === "Add") iconName = "add-circle";
            else if (route.name === "Filter") iconName = "filter";
            else if (route.name === "Settings") iconName = "settings";
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home">
          {() => (
            <HomeScreen
              menuItems={menuItems}
              filteredItems={filteredItems}
              filterActive={filterActive}
              clearFilter={clearFilter}
              setSelectedItem={setSelectedItem}
            />
          )}
        </Tab.Screen>

        <Tab.Screen name="Add">
          {() => <AddScreen addItem={addItem} showModal={showModal} />}
        </Tab.Screen>

        <Tab.Screen name="Filter">
          {() => (
            <FilterScreen menuItems={menuItems} applyFilter={applyFilter} />
          )}
        </Tab.Screen>

        <Tab.Screen name="Settings">
          {() => (
            <SettingsScreen darkMode={darkMode} toggleTheme={toggleTheme} />
          )}
        </Tab.Screen>
      </Tab.Navigator>

      {/* App-level modals */}
      <MessageModal {...modal} onClose={closeModal} />

      {selectedItem && (
        <Modal transparent animationType="fade" visible={true}>
          <View style={styles.modalOverlay}>
            <View
              style={[styles.modalBox, { padding: 0, overflow: "hidden" }]}
            >
              <Image
                source={{ uri: selectedItem.image || IMG.fallback }}
                style={{ width: "100%", height: 220 }}
              />
              <View style={{ padding: 20 }}>
                <Text style={styles.modalTitle}>{selectedItem.name}</Text>
                <Text style={{ color: "#555", marginVertical: 8 }}>
                  {selectedItem.description}
                </Text>
                <Text style={{ fontWeight: "700", color: "#388E3C" }}>
                  €{selectedItem.price.toFixed(2)} • {selectedItem.course}
                </Text>
                <TouchableOpacity
                  onPress={() => setSelectedItem(null)}
                  style={[styles.modalButton, { marginTop: 16 }]}
                >
                  <Text style={styles.modalButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </NavigationContainer>
  );
};

export default App;

/* ========= STYLES ========= */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "transparent" },
  header: {
    fontSize: 28,
    fontWeight: "800",
    color: "#8B0000",
    textAlign: "center",
    marginBottom: 16,
  },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 10 },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    elevation: 3,
  },
  statValue: { fontSize: 20, fontWeight: "800", color: "#222" },
  statLabel: { fontSize: 12, color: "#777" },
  addButton: {
    backgroundColor: "#B71C1C",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  addButtonText: { color: "white", fontWeight: "700", fontSize: 16 },
  clearFilterBox: {
    backgroundColor: "rgba(255,235,238,0.9)",
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
  },
  clearFilterText: { textAlign: "center", color: "#B71C1C", fontWeight: "700" },
  card: {
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 16,
    borderRadius: 16,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: { fontSize: 18, fontWeight: "700", color: "#333" },
  cardPrice: { fontSize: 16, fontWeight: "700", color: "#388E3C" },
  cardDescription: { color: "#555", marginVertical: 6, fontSize: 14 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF59D",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 4,
  },
  badgeText: { color: "#795548", fontWeight: "700", fontSize: 12 },
  input: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  label: { fontWeight: "700", color: "#333", marginTop: 10, marginBottom: 4 },
  pickerWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: 6,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f4f4f4",
  },
  pillActive: { backgroundColor: "#B71C1C" },
  pillText: { color: "#333" },
  pillTextActive: { color: "white" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 14,
    width: "86%",
    maxWidth: 520,
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "800", color: "#B71C1C", marginBottom: 10 },
  modalText: { color: "#333", textAlign: "center", marginBottom: 20 },
  modalButton: {
    backgroundColor: "#B71C1C",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  modalButtonText: { color: "white", fontWeight: "800" },
  emptyText: { textAlign: "center", color: "#777", marginTop: 20 },
});
