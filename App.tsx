import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  FlatList,
} from 'react-native';

// --- TYPES ---
type Course = 'Starter' | 'Main Course' | 'Dessert' | 'Beverage';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  course: Course;
}

interface PickerOption {
  label: string;
  value: string;
}

type ScreenName = 'Home' | 'AddMenu' | 'Filter';

// --- CONSTANTS ---
const COURSES: PickerOption[] = [
  { label: 'Starter', value: 'Starter' },
  { label: 'Main Course', value: 'Main Course' },
  { label: 'Dessert', value: 'Dessert' },
  { label: 'Beverage', value: 'Beverage' },
];

const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: '1',
    name: 'Bruschetta al Pomodoro',
    description: 'Grilled bread topped with fresh tomatoes, basil, garlic, and olive oil.',
    price: 8.5,
    course: 'Starter',
  },
  {
    id: '2',
    name: 'Spaghetti Carbonara',
    description: 'Classic Roman pasta with eggs, cheese, and pancetta.',
    price: 16.5,
    course: 'Main Course',
  },
  {
    id: '3',
    name: 'Tiramisu',
    description: 'Coffee-soaked ladyfingers with mascarpone.',
    price: 7.5,
    course: 'Dessert',
  },
  {
    id: '4',
    name: 'Espresso',
    description: 'Strong Italian coffee shot.',
    price: 3.0,
    course: 'Beverage',
  },
];


interface MessageModalProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

const MessageModal: React.FC<MessageModalProps> = ({ visible, title, message, onClose }) => (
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

interface MenuItemCardProps {
  item: MenuItem;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item }) => (
  <View style={styles.card}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardPrice}>€{item.price.toFixed(2)}</Text>
    </View>
    <Text style={styles.cardDescription}>{item.description}</Text>
    <Text style={styles.courseTag}>{item.course}</Text>
  </View>
);

interface PickerProps {
  selectedValue: string;
  onValueChange: (value: string) => void;
  options: PickerOption[];
}

const Picker: React.FC<PickerProps> = ({ selectedValue, onValueChange, options }) => (
  <View>
    {options.map((opt) => (
      <TouchableOpacity
        key={opt.value}
        style={[
          styles.option,
          selectedValue === opt.value && styles.optionSelected,
        ]}
        onPress={() => onValueChange(opt.value)}
      >
        <Text
          style={[
            styles.optionText,
            selectedValue === opt.value && styles.optionTextSelected,
          ]}
        >
          {opt.label}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);

// --- SCREENS ---

interface HomeScreenProps {
  navigateTo: (screen: ScreenName) => void;
  menuItems: MenuItem[];
  filteredItems: MenuItem[];
  filterActive: boolean;
  clearFilter: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({
  navigateTo,
  menuItems,
  filteredItems,
  filterActive,
  clearFilter,
}) => {
  const totalItems = menuItems.length;
  const totalPrice = menuItems.reduce((sum, item) => sum + item.price, 0);
  const avgPrice = totalItems ? (totalPrice / totalItems).toFixed(2) : '0.00';

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Bella Cucina</Text>

      <View style={styles.statsBox}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalItems}</Text>
          <Text style={styles.statLabel}>Total Items</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>€{avgPrice}</Text>
          <Text style={styles.statLabel}>Avg Price</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.addButton} onPress={() => navigateTo('AddMenu')}>
          <Text style={styles.addButtonText}>+ Add Item</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton} onPress={() => navigateTo('Filter')}>
          <Text style={styles.filterButtonText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {filterActive && (
        <TouchableOpacity style={styles.clearFilterBox} onPress={clearFilter}>
          <Text style={styles.clearFilterText}>Filter Applied (tap to clear)</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={filterActive ? filteredItems : menuItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MenuItemCard item={item} />}
        ListEmptyComponent={<Text style={styles.emptyText}>No items found.</Text>}
      />
    </View>
  );
};

interface AddMenuScreenProps {
  navigateTo: (screen: ScreenName) => void;
  addItem: (item: Omit<MenuItem, 'id'>) => void;
  showModal: (title: string, message: string) => void;
}

const AddMenuScreen: React.FC<AddMenuScreenProps> = ({ navigateTo, addItem, showModal }) => {
  const [dishName, setDishName] = useState('');
  const [description, setDescription] = useState('');
  const [course, setCourse] = useState<Course>(COURSES[0].value as Course);
  const [price, setPrice] = useState('');

  const handleSave = () => {
    if (!dishName || !description || !price) {
      showModal('Validation Error', 'Please fill in all fields.');
      return;
    }

    const priceValue = parseFloat(price.replace(',', '.'));
    if (isNaN(priceValue) || priceValue <= 0) {
      showModal('Validation Error', 'Enter a valid positive price.');
      return;
    }

    addItem({ name: dishName, description, course, price: priceValue });
    navigateTo('Home');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Add New Dish</Text>

      <TextInput
        style={styles.input}
        placeholder="Dish Name"
        value={dishName}
        onChangeText={setDishName}
      />

      <TextInput
        style={[styles.input, { height: 80 }]}
        placeholder="Description"
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <Text style={styles.label}>Course</Text>
      <Picker selectedValue={course} onValueChange={(val) => setCourse(val as Course)} options={COURSES} />

      <TextInput
        style={styles.input}
        placeholder="Price (€)"
        keyboardType="decimal-pad"
        value={price}
        onChangeText={setPrice}
      />

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.addButton} onPress={handleSave}>
          <Text style={styles.addButtonText}>Save</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton} onPress={() => navigateTo('Home')}>
          <Text style={styles.filterButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

interface FilterScreenProps {
  navigateTo: (screen: ScreenName) => void;
  menuItems: MenuItem[];
  applyFilter: (items: MenuItem[], isFiltered: boolean) => void;
}

const FilterScreen: React.FC<FilterScreenProps> = ({ navigateTo, menuItems, applyFilter }) => {
  const allCourses = [{ label: 'All Courses', value: 'All Courses' }, ...COURSES];
  const [selectedCourse, setSelectedCourse] = useState<string>('All Courses');

  const filteredItems = useMemo(() => {
    if (selectedCourse === 'All Courses') return menuItems;
    return menuItems.filter((i) => i.course === selectedCourse);
  }, [selectedCourse, menuItems]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Filter Menu</Text>

      <Text style={styles.label}>Select Course</Text>
      <Picker selectedValue={selectedCourse} onValueChange={setSelectedCourse} options={allCourses} />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          applyFilter(filteredItems, selectedCourse !== 'All Courses');
          navigateTo('Home');
        }}
      >
        <Text style={styles.addButtonText}>Apply Filter</Text>
      </TouchableOpacity>

      <Text style={styles.subHeader}>Preview ({filteredItems.length})</Text>
      {filteredItems.map((item) => (
        <MenuItemCard key={item.id} item={item} />
      ))}
    </ScrollView>
  );
};

// --- MAIN APP ---
const App: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [screen, setScreen] = useState<ScreenName>('Home');
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [filterActive, setFilterActive] = useState<boolean>(false);
  const [modal, setModal] = useState<{ visible: boolean; title: string; message: string }>({
    visible: false,
    title: '',
    message: '',
  });

  const navigateTo = (s: ScreenName) => setScreen(s);

  const addItem = (newItemData: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = { id: Date.now().toString(), ...newItemData };
    const updatedMenuItems = [newItem, ...menuItems];
    setMenuItems(updatedMenuItems);
    if (filterActive) setFilteredItems([newItem, ...filteredItems]);
  };

  const applyFilter = (items: MenuItem[], isFiltered: boolean) => {
    setFilteredItems(items);
    setFilterActive(isFiltered);
  };

  const clearFilter = () => {
    setFilterActive(false);
    setFilteredItems(menuItems);
  };

  const showModal = (title: string, message: string) =>
    setModal({ visible: true, title, message });

  const closeModal = () =>
    setModal({ visible: false, title: '', message: '' });

  let ScreenComponent;
  if (screen === 'Home')
    ScreenComponent = (
      <HomeScreen
        navigateTo={navigateTo}
        menuItems={menuItems}
        filteredItems={filteredItems}
        filterActive={filterActive}
        clearFilter={clearFilter}
      />
    );
  else if (screen === 'AddMenu')
    ScreenComponent = (
      <AddMenuScreen navigateTo={navigateTo} addItem={addItem} showModal={showModal} />
    );
  else
    ScreenComponent = (
      <FilterScreen navigateTo={navigateTo} menuItems={menuItems} applyFilter={applyFilter} />
    );

  return (
    <View style={{ flex: 1 }}>
      {ScreenComponent}
      <MessageModal {...modal} onClose={closeModal} />
    </View>
  );
};

export default App;

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#FFF8E1' },
  header: { fontSize: 24, fontWeight: 'bold', color: '#B71C1C', marginBottom: 16, textAlign: 'center' },
  subHeader: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 20 },
  statsBox: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'white', padding: 12, borderRadius: 10, marginBottom: 10 },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: '#777' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 },
  addButton: { flex: 1, backgroundColor: '#B71C1C', padding: 12, borderRadius: 8, marginRight: 5 },
  addButtonText: { color: 'white', fontWeight: 'bold', textAlign: 'center' },
  filterButton: { flex: 1, borderColor: '#B71C1C', borderWidth: 2, padding: 12, borderRadius: 8, marginLeft: 5 },
  filterButtonText: { color: '#B71C1C', fontWeight: 'bold', textAlign: 'center' },
  clearFilterBox: { backgroundColor: '#FFCDD2', padding: 8, borderRadius: 8, marginBottom: 10 },
  clearFilterText: { textAlign: 'center', color: '#B71C1C', fontWeight: '600' },
  card: { backgroundColor: 'white', padding: 12, borderRadius: 10, marginVertical: 6, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardPrice: { fontSize: 16, fontWeight: 'bold', color: '#388E3C' },
  cardDescription: { color: '#555', marginVertical: 6 },
  courseTag: { backgroundColor: '#FFF59D', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, color: '#795548', fontWeight: '600', fontSize: 12 },
  input: { backgroundColor: 'white', borderRadius: 8, padding: 10, fontSize: 16, marginVertical: 6, borderWidth: 1, borderColor: '#ccc' },
  label: { fontWeight: 'bold', color: '#333', marginTop: 10, marginBottom: 4 },
  option: { padding: 10, borderRadius: 8, backgroundColor: '#f4f4f4', marginVertical: 3 },
  optionSelected: { backgroundColor: '#B71C1C' },
  optionText: { color: '#333', textAlign: 'center' },
  optionTextSelected: { color: 'white', fontWeight: 'bold' },
  emptyText: { textAlign: 'center', color: '#777', marginTop: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: 'white', padding: 20, borderRadius: 10, width: '80%', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  modalText: { fontSize: 16, marginBottom: 20, textAlign: 'center' },
  modalButton: { backgroundColor: '#B71C1C', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  modalButtonText: { color: 'white', fontWeight: 'bold' },
});
